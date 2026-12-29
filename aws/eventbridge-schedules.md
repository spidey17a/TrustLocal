# EventBridge Scheduler configuration

Create two schedules in the same AWS Region as the Lambda functions.

## 1. Pending booking reminder
- Schedule type: recurring
- Rate: `rate(5 minutes)`
- Target: `TrustLocalReminderLambda`
- Flexible time window: Off for a predictable classroom demo
- Target execution role: allow `lambda:InvokeFunction` on this Lambda only

## 2. Daily analytics email
- Schedule type: recurring
- Rate: `rate(1 day)` (or use a cron expression for a specific local-time report)
- Target: `TrustLocalAnalyticsLambda`
- Note: EventBridge Scheduler cron expressions use UTC unless a time zone is explicitly configured.

## Important
EventBridge invokes the Lambda functions; it does not read booking data itself.
The reminder Lambda sends one admin-topic email for each overdue pending booking and marks it as reminded.
The analytics Lambda sends an aggregate report to the configured SNS topic.
