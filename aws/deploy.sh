#!/usr/bin/env bash
# TrustLocal AWS Serverless Architecture Deployment Script (Bash)
# Deploys Amazon EventBridge, AWS Lambda, Amazon SNS, Amazon DynamoDB, and Amazon API Gateway.

set -e

STACK_NAME="${STACK_NAME:-trustlocal-aws-prod}"
REGION="${AWS_REGION:-ap-south-1}"
ADMIN_EMAIL="${ADMIN_EMAIL:-}"
ENVIRONMENT="${ENVIRONMENT:-prod}"

echo "=========================================================="
echo "  TrustLocal AWS Serverless Infrastructure Deployment"
echo "  EventBridge • Lambda • SNS • DynamoDB • API Gateway"
echo "=========================================================="

echo "--> Verifying AWS CLI..."
aws --version

echo "--> Verifying AWS Credentials..."
aws sts get-caller-identity

TEMPLATE_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/template.yaml"

PARAMS=("EnvironmentName=${ENVIRONMENT}")
if [ -n "$ADMIN_EMAIL" ]; then
  PARAMS+=("AdminEmail=${ADMIN_EMAIL}")
  echo "    Subscribing email to SNS: $ADMIN_EMAIL"
fi

echo "--> Deploying CloudFormation Stack: $STACK_NAME in $REGION..."
aws cloudformation deploy \
  --template-file "$TEMPLATE_PATH" \
  --stack-name "$STACK_NAME" \
  --capabilities CAPABILITY_IAM \
  --region "$REGION" \
  --parameter-overrides "${PARAMS[@]}"

echo "=========================================================="
echo "  SUCCESS! TrustLocal AWS Stack Deployed Successfully"
echo "=========================================================="

aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --region "$REGION" \
  --query "Stacks[0].Outputs" \
  --output table
