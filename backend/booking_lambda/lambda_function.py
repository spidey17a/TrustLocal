"""TrustLocal Booking Lambda Handler.
Integrates API Gateway, Amazon DynamoDB, Amazon EventBridge, and Amazon SNS.

- Ingests bookings via HTTP POST from the frontend mobile UI.
- Stores booking records in DynamoDB (TrustLocalBookings).
- Publishes custom events to Amazon EventBridge (TrustLocalEventBus).
- Sends instant notifications via Amazon SNS to administrators and service partners.
- Supports GET /bookings to fetch cloud-persisted bookings.
"""
import json
import os
import uuid
from datetime import datetime, timezone

import boto3

# Initialize AWS SDK Clients
dynamodb = boto3.resource("dynamodb")
eventbridge = boto3.client("events")
sns = boto3.client("sns")

TABLE_NAME = os.environ.get("TABLE_NAME", "TrustLocalBookings")
EVENT_BUS_NAME = os.environ.get("EVENT_BUS_NAME", "TrustLocalEventBus")
SNS_TOPIC_ARN = os.environ.get("SNS_TOPIC_ARN", "")

table = dynamodb.Table(TABLE_NAME)

CORS_HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,GET,POST,PUT,DELETE",
}


def build_response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": CORS_HEADERS,
        "body": json.dumps(body, default=str),
    }


def lambda_handler(event, context):
    print("Received event:", json.dumps(event))

    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "POST")

    # Handle CORS Preflight
    if http_method == "OPTIONS":
        return {"statusCode": 204, "headers": CORS_HEADERS, "body": ""}

    # GET /bookings: Retrieve all bookings
    if http_method == "GET":
        try:
            result = table.scan(Limit=50)
            items = result.get("Items", [])
            # Sort newest first if createdAt is present
            items.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
            return build_response(200, {"bookings": items, "count": len(items)})
        except Exception as e:
            print(f"Error fetching bookings: {e}")
            return build_response(500, {"message": "Unable to fetch bookings", "error": str(e)})

    # POST /bookings: Create a new booking
    if http_method != "POST":
        return build_response(405, {"message": f"Method {http_method} not allowed. Use POST or GET."})

    try:
        raw_body = event.get("body") or "{}"
        if isinstance(raw_body, str):
            payload = json.loads(raw_body)
        else:
            payload = raw_body

        # Normalize field names to match mobile UI and API clients
        service = str(payload.get("service") or "General Home Service").strip()
        issue = str(payload.get("issue") or payload.get("problem") or "Standard Service").strip()
        details = str(payload.get("details") or payload.get("problem") or "").strip()
        name = str(payload.get("name") or payload.get("contactName") or "Customer").strip()
        phone = str(payload.get("phone") or payload.get("contactPhone") or "").strip()
        email = str(payload.get("email") or "customer@trustlocal.demo").strip()
        location = str(payload.get("location") or payload.get("address") or "Pune, Maharashtra").strip()
        partner = str(payload.get("partner") or "Rohan Plumbing Services").strip()
        when = str(payload.get("when") or "asap").strip()
        scheduled_at = str(payload.get("scheduledAt") or "").strip()
        estimated_price = str(payload.get("estimatedPrice") or "₹199 - ₹399").strip()

        now_iso = datetime.now(timezone.utc).isoformat()
        booking_id = payload.get("id") or f"TL-{uuid.uuid4().hex[:6].upper()}"

        booking = {
            "bookingId": booking_id,
            "service": service[:80],
            "issue": issue[:120],
            "problem": details[:500] if details else issue[:120],
            "name": name[:100],
            "phone": phone[:30],
            "email": email[:150],
            "location": location[:200],
            "partner": partner[:100],
            "when": when[:30],
            "scheduledAt": scheduled_at[:60],
            "estimatedPrice": estimated_price[:40],
            "status": "PENDING",
            "createdAt": now_iso,
            "reminded": False,
        }

        # 1. Persist to Amazon DynamoDB
        table.put_item(Item=booking)
        print(f"Stored booking {booking_id} in DynamoDB table {TABLE_NAME}")

        # 2. Publish Custom Event to Amazon EventBridge
        eventbridge_sent = False
        try:
            eb_entry = {
                "Source": "trustlocal.app",
                "DetailType": "BookingCreated",
                "Detail": json.dumps(booking),
                "EventBusName": EVENT_BUS_NAME,
            }
            eb_response = eventbridge.put_events(Entries=[eb_entry])
            failed_count = eb_response.get("FailedEntryCount", 0)
            eventbridge_sent = (failed_count == 0)
            print(f"EventBridge put_events response: {eb_response}")
        except Exception as eb_err:
            print(f"Warning: Failed to emit EventBridge event: {eb_err}")

        # 3. Publish Notification to Amazon SNS
        sns_sent = False
        if SNS_TOPIC_ARN:
            try:
                sns_subject = f"TrustLocal: New {service} Booking ({booking_id})"
                sns_message = (
                    f"🎉 NEW SERVICE BOOKING RECEIVED\n"
                    f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                    f"• Booking ID : {booking_id}\n"
                    f"• Service    : {service}\n"
                    f"• Issue      : {issue}\n"
                    f"• Details    : {details or 'N/A'}\n"
                    f"• Customer   : {name}\n"
                    f"• Phone      : {phone or 'Not provided'}\n"
                    f"• Address    : {location}\n"
                    f"• Partner    : {partner}\n"
                    f"• Timing     : {'ASAP (Within 30-45 mins)' if when == 'asap' else scheduled_at}\n"
                    f"• Est. Price : {estimated_price}\n"
                    f"• Status     : PENDING\n"
                    f"• Created At : {now_iso}\n"
                    f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                    f"Login to TrustLocal Partner Portal to accept or decline."
                )
                sns.publish(
                    TopicArn=SNS_TOPIC_ARN,
                    Subject=sns_subject[:100],
                    Message=sns_message,
                )
                sns_sent = True
                print(f"Published SNS alert to {SNS_TOPIC_ARN}")
            except Exception as sns_err:
                print(f"Warning: Failed to publish to SNS: {sns_err}")

        return build_response(
            201,
            {
                "message": "Booking successfully created and broadcasted to AWS services",
                "booking": booking,
                "awsIntegration": {
                    "dynamodb": True,
                    "eventbridge": eventbridge_sent,
                    "sns": sns_sent,
                    "eventBus": EVENT_BUS_NAME,
                },
            },
        )

    except json.JSONDecodeError:
        return build_response(400, {"message": "Invalid JSON in request body"})
    except Exception as exc:
        print(f"Internal error creating booking: {exc}")
        return build_response(500, {"message": "Internal server error creating booking", "error": str(exc)})
