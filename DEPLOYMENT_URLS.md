# 🌐 Deployment URLs - Rift Rewind

**Last Updated:** November 8, 2025

---

## 🚀 Live Application

### Frontend (HTTPS - CloudFront)
```
https://d2xhrztip8qm8j.cloudfront.net
```
**Status:** ✅ Deploying (10-15 minutes)  
**Features:** SSL/TLS, CDN Caching, HTTPS redirect

### Frontend (HTTP - S3 Backup)
```
http://rift-rewind-frontend.s3-website-us-east-1.amazonaws.com
```
**Status:** ✅ Active  
**Features:** Fast access, no SSL

### Backend API (HTTPS - Lambda)
```
https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws
```
**Status:** ✅ Active  
**Endpoints:**
- `GET /health` - Health check
- `POST /` or `/analyze` - Analyze summoner

---

## 📊 Infrastructure

### AWS Resources

**Lambda Function:**
- Name: `rift-rewind-api`
- Region: `us-east-1`
- Runtime: Python 3.11
- Memory: 512 MB
- Timeout: 120 seconds
- Layer: `rift-rewind-dependencies:2`

**S3 Bucket:**
- Name: `rift-rewind-frontend`
- Region: `us-east-1`
- Type: Static website hosting
- Size: ~200 KB (React build)

**CloudFront Distribution:**
- ID: `ELM8YA71PYFDK`
- Domain: `d2xhrztip8qm8j.cloudfront.net`
- SSL: ✅ AWS Certificate
- Caching: Enabled

**DynamoDB Tables:**
- `rift-rewind-users`
- `rift-rewind-matches`
- `rift-rewind-insights`
- `rift-rewind-cache`

---

## 🧪 Testing

### Test Frontend (HTTP - Available Now)
```bash
open http://rift-rewind-frontend.s3-website-us-east-1.amazonaws.com
```

### Test Frontend (HTTPS - Wait 10-15 min)
```bash
# Check deployment status
aws cloudfront get-distribution --id ELM8YA71PYFDK --query 'Distribution.Status'

# When "Deployed", open:
open https://d2xhrztip8qm8j.cloudfront.net
```

### Test Backend API
```bash
# Health check
curl https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws/health

# Analyze summoner
curl -X POST https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"gameName":"Hide on bush","tagLine":"KR1","region":"kr","match_count":10}'
```

---

## 📝 API Examples

### Health Check
```bash
curl https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "rift-rewind-api",
  "version": "2.1.0",
  "riot_api_configured": true
}
```

### Analyze Summoner
```bash
curl -X POST https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{
    "gameName": "Faker",
    "tagLine": "T1",
    "region": "kr",
    "match_count": 20
  }'
```

---

## 🔧 Management Commands

### Update Frontend
```bash
cd 3_dev/frontend_react
npm run build
aws s3 sync dist/ s3://rift-rewind-frontend/ --delete
# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id ELM8YA71PYFDK --paths "/*"
```

### Update Backend
```bash
cd 3_dev/lambda_simple_api
zip lambda_simple_api.zip lambda_handler.py
aws lambda update-function-code --function-name rift-rewind-api --zip-file fileb://lambda_simple_api.zip
```

### Check CloudFront Status
```bash
aws cloudfront get-distribution --id ELM8YA71PYFDK --query 'Distribution.[Status,DomainName]' --output table
```

### View Logs
```bash
# Lambda logs
aws logs tail /aws/lambda/rift-rewind-api --region us-east-1 --follow

# CloudFront access logs (if enabled)
aws s3 ls s3://cloudfront-logs-rift-rewind/
```

---

## 💰 Cost Breakdown

### Current Usage (Estimated)
- **Lambda:** FREE (within 1M requests free tier)
- **S3:** FREE (within 5GB storage free tier)
- **CloudFront:** FREE (within 1TB data transfer free tier)
- **DynamoDB:** FREE (within 25GB storage free tier)

**Total Monthly Cost:** $0-2 (entirely within free tier for demo/hackathon)

---

## 🔒 Security

### Current Setup
✅ **HTTPS on Frontend** (CloudFront SSL)  
✅ **HTTPS on Backend** (Lambda Function URL)  
✅ **CORS Enabled** (all origins for demo)  
✅ **No Exposed Secrets** (environment variables)  
✅ **Public Read S3** (static assets only)  

### Production Recommendations
- [ ] Restrict CORS to specific domains
- [ ] Add API authentication (API keys or Cognito)
- [ ] Enable WAF on CloudFront
- [ ] Add custom domain with Route53
- [ ] Enable CloudFront access logs
- [ ] Add rate limiting on Lambda

---

## 📞 Support

### CloudFront Not Working?
Wait 10-15 minutes for deployment to complete. Check status:
```bash
aws cloudfront get-distribution --id ELM8YA71PYFDK --query 'Distribution.Status'
```

### Lambda Errors?
Check CloudWatch logs:
```bash
aws logs tail /aws/lambda/rift-rewind-api --region us-east-1 --since 10m
```

### S3 Access Denied?
Verify bucket policy allows public read:
```bash
aws s3api get-bucket-policy --bucket rift-rewind-frontend
```

---

## 🎯 Quick Links

| Resource | URL | Status |
|----------|-----|--------|
| **Frontend (HTTPS)** | https://d2xhrztip8qm8j.cloudfront.net | ⏳ Deploying |
| **Frontend (HTTP)** | http://rift-rewind-frontend.s3-website-us-east-1.amazonaws.com | ✅ Active |
| **Backend API** | https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws | ✅ Active |
| **GitHub Repo** | TBD | ⏳ Pending |
| **Demo Video** | TBD | ⏳ Pending |

---

**Note:** CloudFront distribution takes 10-15 minutes to deploy globally. Use S3 URL for immediate testing.

