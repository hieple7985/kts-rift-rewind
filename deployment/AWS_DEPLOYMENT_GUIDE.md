# 🚀 AWS DEPLOYMENT GUIDE

**Complete step-by-step guide to deploy Rift Rewind to AWS**

---

## 📋 PREREQUISITES

- AWS Account with access to:
  - Lambda
  - CloudFront
  - DynamoDB
  - S3
  - IAM
- AWS CLI configured
- Python 3.11+
- Node.js 18+
- Riot Games API Key

---

## 🔧 STEP 1: SETUP AWS CREDENTIALS

```bash
# Configure AWS CLI
aws configure

# Enter:
# AWS Access Key ID: [your-key]
# AWS Secret Access Key: [your-secret]
# Default region: us-east-1
# Default output format: json
```

---

## 📦 STEP 2: CREATE DYNAMODB TABLES

```bash
# Create users table
aws dynamodb create-table \
  --table-name rift-rewind-users \
  --attribute-definitions AttributeName=summoner_id,AttributeType=S \
  --key-schema AttributeName=summoner_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Create matches table
aws dynamodb create-table \
  --table-name rift-rewind-matches \
  --attribute-definitions AttributeName=match_id,AttributeType=S \
  --key-schema AttributeName=match_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Create insights table
aws dynamodb create-table \
  --table-name rift-rewind-insights \
  --attribute-definitions AttributeName=summoner_id,AttributeType=S \
  --key-schema AttributeName=summoner_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Create cache table
aws dynamodb create-table \
  --table-name rift-rewind-cache \
  --attribute-definitions AttributeName=cache_key,AttributeType=S \
  --key-schema AttributeName=cache_key,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

---

## 🔐 STEP 3: CREATE IAM ROLE FOR LAMBDA

```bash
# Create trust policy file
cat > trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create role
aws iam create-role \
  --role-name rift-rewind-lambda-role \
  --assume-role-policy-document file://trust-policy.json

# Attach policies
aws iam attach-role-policy \
  --role-name rift-rewind-lambda-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam attach-role-policy \
  --role-name rift-rewind-lambda-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess

aws iam attach-role-policy \
  --role-name rift-rewind-lambda-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonBedrockFullAccess
```

---

## 📦 STEP 4: PACKAGE LAMBDA FUNCTION

```bash
# Create deployment package
cd projects/008-rift-rewind

# Create lambda directory
mkdir -p lambda_package

# Copy source code
cp -r src lambda_package/

# Install dependencies
pip install -r requirements.txt -t lambda_package/

# Copy Lambda handler
cp aws/lambda_handler.py lambda_package/

# Create zip file
cd lambda_package
zip -r ../rift-rewind-lambda.zip .
cd ..
```

---

## ⚡ STEP 5: CREATE LAMBDA FUNCTION

```bash
# Get role ARN
ROLE_ARN=$(aws iam get-role --role-name rift-rewind-lambda-role --query 'Role.Arn' --output text)

# Create Lambda function
aws lambda create-function \
  --function-name rift-rewind-api \
  --runtime python3.11 \
  --role $ROLE_ARN \
  --handler lambda_handler.handler \
  --zip-file fileb://rift-rewind-lambda.zip \
  --timeout 60 \
  --memory-size 512 \
  --environment Variables="{RIOT_API_KEY=your_key,AWS_REGION=us-east-1}" \
  --region us-east-1

# Get function URL
aws lambda create-function-url-config \
  --function-name rift-rewind-api \
  --auth-type NONE \
  --cors AllowOrigins=*,AllowMethods=POST,AllowHeaders=* \
  --region us-east-1
```

---

## 🌐 STEP 6: SETUP S3 FOR FRONTEND

```bash
# Create S3 bucket
aws s3 mb s3://rift-rewind-frontend-$(date +%s) --region us-east-1

# Build frontend
cd frontend
npm install
npm run build

# Upload to S3
aws s3 sync build/ s3://rift-rewind-frontend-xxx/ --delete

# Enable static website hosting
aws s3 website s3://rift-rewind-frontend-xxx/ \
  --index-document index.html \
  --error-document index.html
```

---

## 🚀 STEP 7: SETUP CLOUDFRONT

```bash
# Create CloudFront distribution using config
aws cloudfront create-distribution \
  --distribution-config file://aws/cloudfront_config.json

# Get distribution URL from output
# Example: d123456.cloudfront.net
```

---

## ✅ STEP 8: VERIFY DEPLOYMENT

```bash
# Test Lambda function
curl -X POST https://your-lambda-url/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"summoner_name": "Faker", "region": "kr"}'

# Expected response:
# {
#   "summoner_id": "...",
#   "summoner_name": "Faker",
#   "metrics": {...},
#   "patterns": {...},
#   "insights": {...}
# }

# Test CloudFront
curl https://your-cloudfront-url/
```

---

## 🔗 STEP 9: UPDATE ENVIRONMENT VARIABLES

```bash
# Update .env with deployed URLs
LAMBDA_URL=https://your-lambda-url
CLOUDFRONT_URL=https://your-cloudfront-url
FRONTEND_URL=https://your-cloudfront-url

# Update Lambda environment
aws lambda update-function-configuration \
  --function-name rift-rewind-api \
  --environment Variables="{RIOT_API_KEY=your_key,FRONTEND_URL=$FRONTEND_URL}"
```

---

## 📊 STEP 10: MONITOR & OPTIMIZE

```bash
# View Lambda logs
aws logs tail /aws/lambda/rift-rewind-api --follow

# View CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Duration \
  --dimensions Name=FunctionName,Value=rift-rewind-api \
  --start-time 2025-11-05T00:00:00Z \
  --end-time 2025-11-06T00:00:00Z \
  --period 3600 \
  --statistics Average,Maximum
```

---

## 🎯 FINAL URLS FOR DEVPOST

After deployment, you'll have:

1. **Lambda API URL:** `https://your-lambda-url/api/analyze`
2. **CloudFront URL:** `https://your-cloudfront-url/`
3. **Frontend URL:** `https://your-cloudfront-url/`

Use these in Devpost submission!

---

## 🆘 TROUBLESHOOTING

### Lambda timeout
- Increase timeout in Lambda settings
- Optimize code performance

### DynamoDB throttling
- Switch to on-demand billing
- Add indexes for queries

### CloudFront cache issues
- Invalidate cache: `aws cloudfront create-invalidation --distribution-id xxx --paths "/*"`

### CORS errors
- Update CloudFront CORS settings
- Update Lambda CORS headers

---

**Deployment time: ~30-45 minutes**

**Next: Create demo video and testing instructions!**

