# TrustLocal

A local-service booking prototype with a mobile-first customer and partner demo, plus an AWS backend for booking, reminders, and analytics.

## Folder structure

```text
trustlocal/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── assets/
├── backend/
│   ├── booking_lambda/
│   │   └── lambda_function.py
│   ├── reminder_lambda/
│   │   └── lambda_function.py
│   ├── analytics_lambda/
│   │   └── lambda_function.py
│   └── requirements.txt
├── aws/
│   ├── template.yaml
│   ├── deploy.ps1
│   ├── deploy.sh
│   ├── test_aws_flow.py
│   ├── api-gateway-notes.md
│   ├── eventbridge-schedules.md
│   └── iam-policies.json
├── README.md
└── .gitignore
```

## Run the UI
From the repository root, start a local server with Python 3.

```sh
python -m http.server 8765 --bind 127.0.0.1 --directory frontend
```

Open [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

1. Choose **Plumber → View Nearby Plumbers**, select a partner, and click **Book**.
2. Choose **Tap Repair**, continue through scheduling and contact details using sample data, then click **Confirm Booking**.
3. View the simulated tracking screen and check **Profile → My Recent Activity** for the saved booking.
4. Switch to **Profile → Partner** to view and accept the local job.

## Run the backend tests locally

Install the dependencies in your Python environment.

```sh
python -m pip install -r backend/requirements.txt
```

Run the suite with dummy credentials and a region so the SDK can initialize. The tests mock DynamoDB, EventBridge, and SNS.

**PowerShell**

```powershell
$env:AWS_ACCESS_KEY_ID = 'trustlocal-test'
$env:AWS_SECRET_ACCESS_KEY = 'trustlocal-test'
$env:AWS_DEFAULT_REGION = 'ap-south-1'
$env:AWS_EC2_METADATA_DISABLED = 'true'
python aws/test_aws_flow.py
```

**Bash**

```bash
AWS_ACCESS_KEY_ID=trustlocal-test AWS_SECRET_ACCESS_KEY=trustlocal-test \
AWS_DEFAULT_REGION=ap-south-1 AWS_EC2_METADATA_DISABLED=true \
python aws/test_aws_flow.py
```

## AWS deployment files

The [CloudFormation template](aws/template.yaml) and deployment scripts ([PowerShell](aws/deploy.ps1), [Bash](aws/deploy.sh)) define the AWS stack. The template embeds its own Lambda handlers. The test suite above imports the standalone handlers in `backend/`.

### Manual AWS setup reference

1. DynamoDB table `TrustLocalBookings`, partition key `bookingId` (String).
2. SNS topic for administrator notifications; subscribe and confirm your email.
3. Booking Lambda using `backend/booking_lambda/lambda_function.py`, environment variable `TABLE_NAME=TrustLocalBookings`.
4. API Gateway `POST /bookings` integrated with the booking Lambda.
5. Reminder Lambda using `backend/reminder_lambda/lambda_function.py`, environment variables `TABLE_NAME` and `SNS_TOPIC_ARN`.
6. Analytics Lambda using `backend/analytics_lambda/lambda_function.py`, environment variables `TABLE_NAME` and `SNS_TOPIC_ARN`.
7. EventBridge Scheduler schedule `rate(5 minutes)` targeting the reminder Lambda.
8. EventBridge Scheduler daily schedule targeting the analytics Lambda.

## Validation performed
- Verified the customer booking, simulated tracking, reload persistence, and partner acceptance flows in Chrome.
- All three standalone Lambda tests passed with mocked AWS services. The three inline CloudFormation handlers also passed separate mocked checks of their main actions.
- Live AWS deployment and service integration remain unverified.

## Important current limitations
- The frontend saves bookings, partner actions, language, and availability in the current browser. **Connect to AWS** and **Test AWS Flow** are unwired prototype controls.
- The location button requests browser geolocation permission and displays a demo Pune location.
- Backend files are starter code and require AWS resources, environment variables, execution-role permissions, and testing before use.
- Reminder notifications currently go to the subscribed admin SNS email, not directly to the customer. Customer email delivery requires an explicit customer-notification design.
- The reminder Lambda uses DynamoDB Scan for a small demo. A production implementation should use an index/query design, pagination safeguards, and stronger notification idempotency.
- The daily analytics starter counts all records in the table, not only bookings created today. Add a date index or filter before presenting it as daily-only analytics.
- Do not commit AWS credentials, secret keys, or real customer data to GitHub.
