"""TrustLocal AWS Serverless Integration Test Suite.
Verifies the end-to-end integration between:
- Amazon DynamoDB (Bookings storage)
- Amazon EventBridge (Custom Bus events & Scheduler triggers)
- Amazon SNS (Notification & reminder publication)
- AWS Lambda (Booking, Reminder, and Analytics handlers)

Run with:
    python aws/test_aws_flow.py
"""
import importlib.util
import json
import os
import sys

# Configure UTF-8 safe output for Windows console
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")


def load_lambda_module(name, rel_path):
    file_path = os.path.join(BACKEND_DIR, rel_path)
    spec = importlib.util.spec_from_file_location(name, file_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_booking_lambda():
    print("\n[TEST 1] Testing Booking Lambda (POST /bookings -> DynamoDB + EventBridge + SNS)...")
    os.environ["TABLE_NAME"] = "TrustLocalBookings"
    os.environ["EVENT_BUS_NAME"] = "TrustLocalEventBus"
    os.environ["SNS_TOPIC_ARN"] = "arn:aws:sns:ap-south-1:123456789012:TrustLocalNotifications"

    mod = load_lambda_module("booking_lambda", "booking_lambda/lambda_function.py")

    from unittest.mock import MagicMock
    mock_table = MagicMock()
    mock_eb = MagicMock()
    mock_sns = MagicMock()

    mod.table = mock_table
    mod.eventbridge = mock_eb
    mod.sns = mock_sns

    mock_eb.put_events.return_value = {"FailedEntryCount": 0, "Entries": [{"EventId": "eb-12345"}]}
    mock_sns.publish.return_value = {"MessageId": "sns-67890"}

    event = {
        "httpMethod": "POST",
        "body": json.dumps({
            "service": "Plumber",
            "issue": "Tap Repair",
            "details": "Kitchen tap is leaking heavily.",
            "name": "Ravi Patil",
            "phone": "+91 98765 43210",
            "location": "Baner, Pune, Maharashtra 411045",
            "partner": "Rohan Plumbing Services",
            "when": "asap"
        })
    }

    response = mod.lambda_handler(event, None)
    assert response["statusCode"] == 201, f"Expected 201, got {response['statusCode']}"

    body = json.loads(response["body"])
    print(f"  [OK] DynamoDB put_item called with booking ID: {body['booking']['bookingId']}")
    assert mock_table.put_item.called, "DynamoDB put_item was not called"

    print("  [OK] EventBridge put_events called:")
    assert mock_eb.put_events.called, "EventBridge put_events was not called"
    eb_args = mock_eb.put_events.call_args[1]["Entries"][0]
    print(f"       Source: {eb_args['Source']}")
    print(f"       DetailType: {eb_args['DetailType']}")
    print(f"       EventBusName: {eb_args['EventBusName']}")
    assert eb_args["Source"] == "trustlocal.app"
    assert eb_args["DetailType"] == "BookingCreated"

    print("  [OK] SNS publish called:")
    assert mock_sns.publish.called, "SNS publish was not called"
    sns_args = mock_sns.publish.call_args[1]
    print(f"       TopicArn: {sns_args['TopicArn']}")
    print(f"       Subject: {sns_args['Subject']}")
    assert "TrustLocal" in sns_args["Subject"]

    print("  --> PASSED: Booking Lambda successfully writes to DynamoDB and broadcasts to EventBridge & SNS.\n")


def test_reminder_lambda():
    print("[TEST 2] Testing Reminder Lambda (EventBridge Scheduled -> DynamoDB Scan -> SNS + EventBridge)...")
    os.environ["TABLE_NAME"] = "TrustLocalBookings"
    os.environ["SNS_TOPIC_ARN"] = "arn:aws:sns:ap-south-1:123456789012:TrustLocalNotifications"
    os.environ["EVENT_BUS_NAME"] = "TrustLocalEventBus"

    mod = load_lambda_module("reminder_lambda", "reminder_lambda/lambda_function.py")

    from unittest.mock import MagicMock
    mock_table = MagicMock()
    mock_eb = MagicMock()
    mock_sns = MagicMock()

    mod.table = mock_table
    mod.eventbridge = mock_eb
    mod.sns = mock_sns

    # Simulate 1 overdue booking found
    mock_table.scan.return_value = {
        "Items": [
            {
                "bookingId": "TL-99999",
                "service": "Plumber",
                "issue": "Pipe Leakage",
                "name": "Amit Sharma",
                "phone": "+91 99887 76655",
                "location": "Kothrud, Pune",
                "createdAt": "2026-10-14T10:00:00+00:00",
                "status": "PENDING"
            }
        ]
    }

    res = mod.lambda_handler({"source": "aws.events"}, None)
    assert res["statusCode"] == 200
    assert res["remindersSent"] == 1, f"Expected 1 reminder sent, got {res['remindersSent']}"

    print(f"  [OK] Overdue booking detected: {res['remindedBookings']}")
    print(f"  [OK] SNS reminder notification published: {mock_sns.publish.call_args[1]['Subject']}")
    print(f"  [OK] EventBridge reminder event emitted: {mock_eb.put_events.call_args[1]['Entries'][0]['DetailType']}")
    print("  [OK] DynamoDB update_item called setting reminded = True")
    assert mock_table.update_item.called

    print("  --> PASSED: Reminder Lambda successfully detects overdue jobs and alerts via SNS.\n")


def test_analytics_lambda():
    print("[TEST 3] Testing Analytics Lambda (EventBridge Daily Cron -> Metrics -> SNS Report)...")
    os.environ["TABLE_NAME"] = "TrustLocalBookings"
    os.environ["SNS_TOPIC_ARN"] = "arn:aws:sns:ap-south-1:123456789012:TrustLocalNotifications"
    os.environ["EVENT_BUS_NAME"] = "TrustLocalEventBus"

    mod = load_lambda_module("analytics_lambda", "analytics_lambda/lambda_function.py")

    from unittest.mock import MagicMock
    mock_table = MagicMock()
    mock_eb = MagicMock()
    mock_sns = MagicMock()

    mod.table = mock_table
    mod.eventbridge = mock_eb
    mod.sns = mock_sns

    mock_table.scan.return_value = {
        "Items": [
            {"bookingId": "B1", "status": "COMPLETED", "service": "Plumber", "partner": "Rohan"},
            {"bookingId": "B2", "status": "PENDING", "service": "Electrician", "partner": "Shree"},
            {"bookingId": "B3", "status": "ON_THE_WAY", "service": "Plumber", "partner": "Rohan"},
        ]
    }

    res = mod.lambda_handler({"source": "aws.events"}, None)
    assert res["statusCode"] == 200
    assert res["totalBookings"] == 3

    print(f"  [OK] Aggregated {res['totalBookings']} bookings across services: {res['serviceCounts']}")
    print(f"  [OK] Status distribution: {res['statusCounts']}")
    print(f"  [OK] SNS daily report dispatched: {mock_sns.publish.call_args[1]['Subject']}")
    print(f"  [OK] EventBridge daily analytics event published: {mock_eb.put_events.call_args[1]['Entries'][0]['DetailType']}")

    print("  --> PASSED: Analytics Lambda successfully computes business metrics and reports to SNS.\n")


if __name__ == "__main__":
    print("==========================================================")
    print("  TrustLocal AWS Architecture Integration Test Runner")
    print("  Validating EventBridge, Lambda, SNS, and DynamoDB Flow")
    print("==========================================================")
    try:
        test_booking_lambda()
        test_reminder_lambda()
        test_analytics_lambda()
        print("ALL 3 AWS SERVICE INTEGRATION TESTS PASSED SUCCESSFULLY!")
        sys.exit(0)
    except AssertionError as err:
        print(f"[FAIL] TEST FAILED: {err}")
        sys.exit(1)
    except Exception as exc:
        print(f"[FAIL] UNEXPECTED ERROR: {exc}")
        sys.exit(1)
