# 🎮 Rift Rewind - Judge Test Guide

**Live Demo:** https://d2xhrztip8qm8j.cloudfront.net

---

## 🚀 Quick Start (30 seconds)

### **Test Case 1: Analyze Your Stats**

1. **Open:** https://d2xhrztip8qm8j.cloudfront.net
2. **Enter:**
   - Summoner Name: `Hide on bush`
   - Tag: `KR1`
   - Region: `🇰🇷 Korea`
3. **Click:** "Analyze Performance"
4. **Expected Result:**
   - ✅ Stats dashboard loads (Win Rate, KDA, Kills, Deaths, etc.)
   - ✅ Champion performance charts
   - ✅ AI-powered insights from AWS Bedrock
   - ✅ Fun facts about gameplay

---

### **Test Case 2: Compare with Another Player**

1. **After Test Case 1 loads**, scroll down to **"Compare with a Friend"**
2. **Enter:**
   - Friend's Name: `Faker`
   - Tag: `T1`
   - Region: `🇰🇷 Korea`
3. **Click:** "Compare"
4. **Expected Result:**
   - ✅ Side-by-side comparison cards
   - ✅ Win Rate comparison with visual bars
   - ✅ KDA comparison
   - ✅ Most played champions
   - ✅ Compatibility score

---

### **Test Case 3: AI Year-in-Review**

1. **After Test Case 1 loads**, click **"Generate Year in Review"** button
2. **Expected Result:**
   - ✅ AI-generated personalized review
   - ✅ Highlights and achievements
   - ✅ Fun facts
   - ✅ Shareable summary

---

## 🎯 Key Features to Evaluate

### **1. AWS Integration**
- ✅ **AWS Lambda** - Serverless backend processing
- ✅ **AWS Bedrock** - Claude 3 Haiku for AI insights
- ✅ **CloudFront + S3** - Global CDN delivery
- ✅ **Riot Games API** - Real-time player data

### **2. AI-Powered Insights**
- ✅ Personalized performance analysis
- ✅ Champion recommendations
- ✅ Playstyle insights
- ✅ Year-in-review narrative

### **3. User Experience**
- ✅ Mobile responsive design
- ✅ Interactive tooltips (hover over ⓘ icons)
- ✅ Real-time error handling
- ✅ Clean, professional UI

### **4. Technical Excellence**
- ✅ React + TypeScript frontend
- ✅ Python 3.11 Lambda backend
- ✅ Ant Design component library
- ✅ API health monitoring

---

## 📊 Alternative Test Data

If the above examples don't work, try these:

### **Active Players (as of 2024)**

| Region | Name | Tag | Notes |
|--------|------|-----|-------|
| 🇰🇷 Korea | `Hide on bush` | `KR1` | High elo player |
| 🇰🇷 Korea | `Faker` | `T1` | Pro player |
| 🇺🇸 NA | `Doublelift` | `NA1` | Retired pro (may have limited data) |
| 🇪🇺 EUW | `Caps` | `G2` | Pro player |

### **Using Your Own Account**

The best test is with **your own Riot ID**:
1. Open League of Legends client
2. Click your profile → Find your Riot ID (Name#TAG)
3. Enter it in the app
4. Select your region

---

## 🔍 What to Look For

### **✅ Success Indicators**

1. **Fast Load Times** - CloudFront CDN delivers content globally
2. **Accurate Data** - Real-time stats from Riot API
3. **AI Quality** - Personalized, contextual insights from Bedrock
4. **Error Handling** - Clear messages if player not found
5. **Mobile Friendly** - Works on phone/tablet
6. **Visual Polish** - Clean cards, charts, and animations

### **❌ Common Issues (and why they're expected)**

1. **"No matches found"** - Player hasn't played ranked in 2024
   - **Solution:** Try a different player or your own account
2. **"Summoner not found"** - Wrong name/tag/region combination
   - **Solution:** Verify spelling and region match
3. **404 Error** - Valid response when player doesn't exist
   - **Not a bug:** API correctly returns 404 for invalid players

---

## 🏆 Judging Criteria Highlights

### **AWS Usage (40%)**
- ✅ Lambda for serverless compute
- ✅ Bedrock for AI insights
- ✅ S3 + CloudFront for hosting
- ✅ Riot API integration

### **Innovation (30%)**
- ✅ AI-powered year-in-review (like Spotify Wrapped)
- ✅ Social comparison feature
- ✅ Real-time data analysis
- ✅ Personalized insights

### **Technical Implementation (20%)**
- ✅ Clean React + TypeScript code
- ✅ Responsive design
- ✅ Error handling
- ✅ API health checks

### **User Experience (10%)**
- ✅ Intuitive interface
- ✅ Helpful tooltips
- ✅ Clear error messages
- ✅ Mobile responsive

---

## 🎨 UI Features

### **Interactive Tooltips**
Hover over the **ⓘ** icons next to form labels for helpful hints:
- **Summoner Name:** Example players to try
- **Tag:** How to find your Riot tag
- **Region:** Server selection guidance

### **Test Examples Built-in**
Look for the **💡 Test Examples** text under the main title:
- Suggests "Hide on bush#KR1" as a working example
- Guides users to try their own Riot ID

### **Mobile Responsive**
Try on different screen sizes:
- **Desktop:** 4-column stats grid
- **Tablet:** 3-column grid
- **Mobile:** 2-column grid
- **Header:** Adaptive sizing and padding

---

## 🔧 Technical Architecture

```
User Browser
    ↓
CloudFront CDN (Global)
    ↓
S3 Static Hosting (React App)
    ↓
AWS Lambda Function URL
    ↓
Riot Games API ← Real-time player data
    ↓
AWS Bedrock (Claude 3 Haiku) ← AI insights
    ↓
Response to User
```

---

## 📝 Test Checklist

- [ ] **Load homepage** - Fast, clean UI
- [ ] **Search player** - Stats load correctly
- [ ] **View charts** - Champion performance visualized
- [ ] **Read AI insights** - Personalized analysis
- [ ] **Compare players** - Side-by-side comparison works
- [ ] **Generate review** - Year-in-review narrative
- [ ] **Test mobile** - Responsive on small screens
- [ ] **Hover tooltips** - Helpful hints appear
- [ ] **Error handling** - Clear messages for invalid input

---

## 💡 Pro Tips for Judges

1. **Use your own Riot ID** for the most personalized experience
2. **Try the Compare feature** with two very different players (e.g., high elo vs casual)
3. **Check mobile responsiveness** by resizing browser window
4. **Read the AI insights** - they're contextual and unique per player
5. **Hover over ⓘ icons** to see helpful tooltips

---

## 🚨 Troubleshooting

### **"No matches found"**
- **Cause:** Player hasn't played ranked games in 2024
- **Fix:** Try "Hide on bush#KR1" or your own active account

### **"Summoner not found"**
- **Cause:** Name/tag/region mismatch
- **Fix:** Verify spelling, tag format (e.g., KR1, NA1), and region

### **API Connection Issue**
- **Cause:** Lambda cold start or network issue
- **Fix:** Refresh page and try again (usually resolves in 5 seconds)

---

## 📞 Support

- **Live Demo:** https://d2xhrztip8qm8j.cloudfront.net
- **GitHub:** (Private during judging)
- **Documentation:** See `README.md` and `DEPLOYMENT_URLS.md`

---

## 🎯 Expected Test Flow (2 minutes)

1. **0:00-0:30** - Load page, enter "Hide on bush#KR1", click Analyze
2. **0:30-1:00** - Review stats dashboard, charts, AI insights
3. **1:00-1:30** - Scroll to Compare, enter "Faker#T1", click Compare
4. **1:30-2:00** - Review comparison, click "Generate Year in Review"

**Total time:** 2 minutes to see all major features

---

**Thank you for judging! 🎮✨**

