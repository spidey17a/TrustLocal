# API Gateway notes

Create an HTTP API or REST API with a POST route such as `/bookings` integrated with the booking Lambda.
Enable CORS for your frontend origin. For a quick classroom demo, the Lambda sample currently returns permissive CORS headers; replace `*` with your actual frontend origin before public deployment.
Set the frontend API endpoint in `frontend/app.js` when wiring up the backend.
