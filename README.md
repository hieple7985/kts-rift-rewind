# 🎮 Rift Rewind

> AI-Powered League of Legends Year-in-Review Analytics  
> Built for AWS + Riot Games Hackathon

[![Live Demo](https://img.shields.io/badge/Demo-Live-success)](https://d2xhrztip8qm8j.cloudfront.net)
[![AWS](https://img.shields.io/badge/AWS-Lambda%20%7C%20Bedrock%20%7C%20S3-orange)](https://aws.amazon.com)
[![Riot API](https://img.shields.io/badge/Riot-Games%20API-red)](https://developer.riotgames.com)

## 🌟 Overview

**Rift Rewind** is an AI-powered analytics platform that creates personalized year-in-review experiences for League of Legends players, similar to Spotify Wrapped. Using AWS Bedrock (Claude 3 Haiku) and the Riot Games API, it analyzes match history to generate insights, achievements, and social comparisons.

**Live Demo:** https://d2xhrztip8qm8j.cloudfront.net

## ✨ Features

### 🎯 Core Features
- **AI-Powered Insights** - Personalized analysis using AWS Bedrock (Claude 3 Haiku)
- **Performance Analytics** - Win rate, KDA, champion mastery, and more
- **Social Comparison** - Compare stats with friends across regions
- **Year-in-Review** - Shareable AI-generated summaries
- **Real-time Data** - Live stats from Riot Games API

### 🏗️ Technical Highlights
- **Serverless Architecture** - AWS Lambda for scalable backend
- **Global CDN** - CloudFront + S3 for fast worldwide delivery
- **Modern Frontend** - React + TypeScript + Ant Design
- **Mobile Responsive** - Works seamlessly on all devices
- **Error Handling** - Robust error handling with clear user feedback

## 🚀 Quick Start

### Try the Live Demo

1. Visit: https://d2xhrztip8qm8j.cloudfront.net
2. Enter a Riot ID (e.g., `Hide on bush#KR1`)
3. Select region (e.g., Korea)
4. Click "Analyze Performance"

### Test Examples

| Player | Tag | Region | Notes |
|--------|-----|--------|-------|
| Hide on bush | KR1 | Korea | High elo player |
| Faker | T1 | Korea | Pro player |
| Your Riot ID | Your Tag | Your Region | Best experience! |

## 🏗️ Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  CloudFront CDN │ (Global delivery)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   S3 Bucket     │ (React App)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AWS Lambda     │ (Python backend)
└────┬────────┬───┘
     │        │
     ▼        ▼
┌─────────┐ ┌──────────────┐
│ Riot API│ │ AWS Bedrock  │
│         │ │ (Claude 3)   │
└─────────┘ └──────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **TypeScript** - Type-safe development
- **Ant Design** - Enterprise UI components
- **Vite** - Fast build tool
- **Recharts** - Data visualization

### Backend
- **AWS Lambda** - Serverless compute
- **Python 3.11** - Backend language
- **AWS Bedrock** - AI insights (Claude 3 Haiku)
- **Riot Games API** - Player data

### Infrastructure
- **AWS S3** - Static hosting
- **AWS CloudFront** - Global CDN
- **AWS Lambda Function URL** - API endpoint

## 📦 Installation

### Prerequisites
- Node.js 18+
- Python 3.11+
- AWS Account
- Riot Games API Key

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Set environment variables
export RIOT_API_KEY="your-riot-api-key"
export AWS_REGION="us-east-1"

# Run locally
python lambda_function.py
```

## 🚀 Deployment

### Frontend (S3 + CloudFront)

```bash
cd frontend
npm run build
aws s3 sync dist/ s3://your-bucket-name/ --delete
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

### Backend (Lambda)

```bash
cd backend
zip -r function.zip .
aws lambda update-function-code \
  --function-name rift-rewind-api \
  --zip-file fileb://function.zip
```

See `deployment/AWS_DEPLOYMENT_GUIDE.md` for detailed instructions.

## 🎮 Usage

### Analyze Your Stats

1. Enter your Riot ID (Name#TAG)
2. Select your region
3. Click "Analyze Performance"
4. View your stats, charts, and AI insights

### Compare with Friends

1. After analyzing your stats, scroll to "Compare with a Friend"
2. Enter friend's Riot ID and region
3. Click "Compare"
4. See side-by-side comparison

### Generate Year-in-Review

1. After analyzing your stats, click "Generate Year in Review"
2. View AI-generated personalized summary
3. Share on social media

## 📊 Features in Detail

### Performance Analytics
- **Win Rate** - Overall and per champion
- **KDA** - Kills, Deaths, Assists ratios
- **Champion Mastery** - Most played champions
- **Game Patterns** - Play time, game duration
- **Ranked Progress** - Tier and division tracking

### AI Insights (AWS Bedrock)
- Personalized performance analysis
- Playstyle recommendations
- Achievement highlights
- Fun facts and statistics
- Improvement suggestions

### Social Features
- Compare stats with any player
- Cross-region comparisons
- Compatibility scoring
- Shareable results

## 🔒 Privacy & Security

- No data stored permanently
- API calls cached temporarily (1 hour)
- No login required
- Public Riot API data only
- AWS security best practices

## 📝 API Endpoints

### POST /
Analyze player performance

**Request:**
```json
{
  "summoner_name": "Hide on bush",
  "tag_line": "KR1",
  "region": "kr",
  "match_count": 20
}
```

**Response:**
```json
{
  "summoner": { ... },
  "metrics": { ... },
  "insights": { ... },
  "Message": "AI-generated insights"
}
```

## 🧪 Testing

### Frontend
```bash
cd frontend
npm run test
```

### Backend
```bash
cd backend
pytest tests/ -v
```

## 🤝 Contributing

This is a hackathon project. Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🏆 Hackathon

**Event:** AWS + Riot Games Hackathon  
**Theme:** Rift Rewind - Year in Review  
**Deadline:** November 10, 2025  
**Prize Pool:** $26,000 + AWS Credits

## �� Acknowledgments

- **AWS** - For Bedrock AI and cloud infrastructure
- **Riot Games** - For the League of Legends API
- **Ant Design** - For the beautiful UI components
- **Community Dragon** - For champion assets

## 📞 Support

- **Live Demo:** https://d2xhrztip8qm8j.cloudfront.net
- **Documentation:** See `JUDGE_TEST_GUIDE.md`
- **Issues:** Open an issue on GitHub

## 🎯 Roadmap

- [ ] Add more regions (OCE, LAN, LAS, TR, RU)
- [ ] Historical data tracking
- [ ] Team analysis
- [ ] Tournament mode
- [ ] Mobile app

---

**Built with ❤️ for the League of Legends community**
