<#
.SYNOPSIS
    Automated deployment script for TrustLocal AWS Serverless Architecture (PowerShell).
    Deploys Amazon EventBridge, AWS Lambda, Amazon SNS, Amazon DynamoDB, and Amazon API Gateway.

.EXAMPLE
    .\aws\deploy.ps1 -Region "ap-south-1" -AdminEmail "student@example.com"
#>

param(
    [string]$StackName = "trustlocal-aws-prod",
    [string]$Region = "ap-south-1",
    [string]$AdminEmail = "",
    [string]$EnvironmentName = "prod"
)

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  TrustLocal AWS Serverless Infrastructure Deployment" -ForegroundColor Cyan
Write-Host "  EventBridge • Lambda • SNS • DynamoDB • API Gateway" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check AWS CLI
Write-Host "--> Checking AWS CLI installation..." -ForegroundColor Yellow
try {
    $cliVersion = aws --version 2>&1
    Write-Host "    Found: $cliVersion" -ForegroundColor Green
} catch {
    Write-Error "AWS CLI is not installed or not in PATH. Please install AWS CLI v2 first."
}

# 2. Check AWS Credentials
Write-Host "--> Verifying AWS Credentials..." -ForegroundColor Yellow
try {
    $callerId = aws sts get-caller-identity --output json | ConvertFrom-Json
    Write-Host "    Account ID : $($callerId.Account)" -ForegroundColor Green
    Write-Host "    IAM User/Role : $($callerId.Arn)" -ForegroundColor Green
} catch {
    Write-Host "    [WARNING] Could not verify active AWS credentials." -ForegroundColor Red
    Write-Host "    Run 'aws configure' to enter your AWS Access Key ID, Secret Key, and Default Region." -ForegroundColor Red
    Write-Host "    Alternatively, you can upload 'aws/template.yaml' directly in the AWS CloudFormation Console!" -ForegroundColor Cyan
    exit 1
}

# 3. Deploy CloudFormation Stack
Write-Host ""
Write-Host "--> Deploying CloudFormation Stack: $StackName in region: $Region..." -ForegroundColor Yellow

$templatePath = Join-Path $PSScriptRoot "template.yaml"

$cfParams = @(
    "EnvironmentName=$EnvironmentName"
)
if ($AdminEmail -ne "") {
    $cfParams += "AdminEmail=$AdminEmail"
    Write-Host "    Subscribing email to SNS: $AdminEmail" -ForegroundColor Green
}

aws cloudformation deploy `
    --template-file $templatePath `
    --stack-name $StackName `
    --capabilities CAPABILITY_IAM `
    --region $Region `
    --parameter-overrides $cfParams

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "  SUCCESS! TrustLocal AWS Stack Deployed Successfully" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host ""

    # Fetch outputs
    $outputs = aws cloudformation describe-stacks `
        --stack-name $StackName `
        --region $Region `
        --query "Stacks[0].Outputs" `
        --output json | ConvertFrom-Json

    $apiUrl = ""
    $snsArn = ""
    $busName = ""
    $tableName = ""

    foreach ($out in $outputs) {
        Write-Host "  $($out.OutputKey) : $($out.OutputValue)" -ForegroundColor White
        if ($out.OutputKey -eq "ApiEndpoint") { $apiUrl = $out.OutputValue }
        if ($out.OutputKey -eq "SnsTopicArn") { $snsArn = $out.OutputValue }
        if ($out.OutputKey -eq "EventBusName") { $busName = $out.OutputValue }
        if ($out.OutputKey -eq "BookingsTableName") { $tableName = $out.OutputValue }
    }

    Write-Host ""
    Write-Host "----------------------------------------------------------" -ForegroundColor Cyan
    Write-Host "  NEXT STEPS:" -ForegroundColor Cyan
    Write-Host "  1. Copy your API Gateway Endpoint: $apiUrl" -ForegroundColor Yellow
    Write-Host "  2. In TrustLocal app -> Profile -> AWS Cloud Settings -> Paste this URL" -ForegroundColor Yellow
    if ($AdminEmail -ne "") {
        Write-Host "  3. Open your inbox ($AdminEmail) and click 'Confirm Subscription' from AWS SNS." -ForegroundColor Yellow
    }
    Write-Host "----------------------------------------------------------" -ForegroundColor Cyan
} else {
    Write-Error "CloudFormation deployment failed. Check the error messages above."
}
