"""TrustLocal Reminder Lambda Handler.
Invoked automatically by Amazon EventBridge (e.g., rate(5 minutes)).

- Scans DynamoDB for PENDING bookings created at least 15 minutes ago.
- Sends reminder alerts to the Amazon SNS topic.
- Emits an EventBridge event (DetailType: 'BookingReminderSent').
- Updates the DynamoDB booking record (reminded = True) to prevent duplicate alerts.
"""
import json
import os
from datetime import datetime, timedelta, timezone

import boto3
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource("dynamodb")
sns = boto3.client("sns")
eventbridge = boto3.client("events")

TABLE_NAME = os.environ.get("TABLE_NAME", "TrustLocalBookings")
SNS_TOPIC_ARN = os.environ.get("SNS_TOPIC_ARN", "")
EVENT_BUS_NAME = os.environ.get("EVENT_BUS_NAME", "TrustLocalEventBus")
REMINDER_THRESHOLD_MINUTES = int(os.environ.get("REMINDER_THRESHOLD_MINUTES", "15"))

table = dynamodb.Table(TABLE_NAME)


def lambda_handler(event, context):
    print("Reminder Lambda invoked by EventBridge Scheduler. Event:", json.dumps(event))

    now_utc = datetime.now(timezone.utc)
    cutoff_time = (now_utc - timedelta(minutes=REMINDER_THRESHOLD_MINUTES)).isoformat()
    reminders_sent = 0
    reminded_bookings = []

    scan_kwargs = {
        "FilterExpression": (
            Attr("status").eq("PENDING")
            & Attr("createdAt").lte(cutoff_time)
            & (Attr("reminded").not_exists() | Attr("reminded").eq(False))
        )
    }

    while True:
        result = table.scan(**scan_kwargs)
        items = result.get("Items", [])

        for item in items:
            booking_id = item.get("bookingId", "UNKNOWN")
            service = item.get("service", "General Service")
            issue = item.get("issue") or item.get("problem", "N/A")
            customer_name = item.get("name") or item.get("contactName", "Customer")
            customer_phone = item.get("phone") or item.get("contactPhone", "N/A")
            location = item.get("location") or item.get("address", "N/A")
            partner = item.get("partner", "Unassigned")
            created_at = item.get("createdAt", "N/A")

            # 1. Publish to Amazon SNS
            if SNS_TOPIC_ARN:
                try:
                    sns_message = (
                        f"⏰ OVERDUE BOOKING REMINDER\n"
                        f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                        f"• Booking ID : {booking_id}\n"
                        f"• Service    : {service}\n"
                        f"• Issue      : {issue}\n"
                        f"• Customer   : {customer_name} ({customer_phone})\n"
                        f"• Location   : {location}\n"
                        f"• Partner    : {partner}\n"
                        f"• Created At : {created_at}\n"
                        f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                        f"⚠️ This request has been waiting PENDING for over {REMINDER_THRESHOLD_MINUTES} minutes!\n"
                        f"Please assign a verified partner or contact the customer immediately."
                    )
                    sns.publish(
                        TopicArn=SNS_TOPIC_ARN,
                        Subject=f"⏰ TrustLocal Reminder: Pending {service} ({booking_id})",
                        Message=sns_message,
                    )
                except Exception as sns_err:
                    print(f"Error publishing reminder to SNS for {booking_id}: {sns_err}")

            # 2. Emit Event to Amazon EventBridge
            try:
                eb_entry = {
                    "Source": "trustlocal.app",
                    "DetailType": "BookingReminderSent",
                    "Detail": json.dumps({
                        "bookingId": booking_id,
                        "service": service,
                        "customerName": customer_name,
                        "createdAt": created_at,
                        "remindedAt": now_utc.isoformat(),
                    }),
                    "EventBusName": EVENT_BUS_NAME,
                }
                eventbridge.put_events(Entries=[eb_entry])
            except Exception as eb_err:
                print(f"Warning: EventBridge event for reminder {booking_id} failed: {eb_err}")

            # 3. Mark reminded = True in DynamoDB to prevent duplicate reminders
            try:
                table.update_item(
                    Key={"bookingId": booking_id},
                    UpdateExpression="SET reminded = :true, lastRemindedAt = :now",
                    ExpressionAttributeValues={":true": True, ":now": now_utc.isoformat()},
                )
            except Exception as ddb_err:
                print(f"Error updating reminded flag in DynamoDB for {booking_id}: {ddb_err}")

            reminders_sent += 1
            reminded_bookings.append(booking_id)

        last_key = result.get("LastEvaluatedKey")
        if not last_key:
            break
        scan_kwargs["ExclusiveStartKey"] = last_key

    summary = {
        "statusCode": 200,
        "executedAt": now_utc.isoformat(),
        "remindersSent": reminders_sent,
        "remindedBookings": reminded_bookings,
        "cutoffTime": cutoff_time,
    }
    print("Reminder cycle completed:", summary)
    return summary
