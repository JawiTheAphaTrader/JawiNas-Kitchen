# 🫕 JawiNas Kitchen

A beautiful recipe web app powered by **Google Gemini AI** (free tier — no credit card required).
Search any dish to get a full recipe, rich historical origins, and embedded YouTube tutorials.

---

## Project Structure

```
naseem-kitchen/
├── index.html        # Main page
├── style.css         # All styles
├── app.js            # Frontend logic
├── api/
│   └── chat.js       # Vercel serverless proxy (keeps API key secret)
├── vercel.json       # Vercel routing config
└── README.md
```

---

## 🔑 Get a FREE Gemini API Key (no credit card needed)

1. Go to https://aistudio.google.com
2. Sign in with your Google account
3. Click **"Get API Key"** → **"Create API key"**
4. Copy the key — it looks like `AIzaSy...`

**Free limits:** 1,500 requests/day, 15 req/min — plenty for a personal or small public app.

---

## 🚀 Deploy to Vercel via GitHub

### Step 1 — Push to GitHub

```bash
cd naseem-kitchen
git init
git add .
git commit -m "Initial commit – Naseem Kitchen"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/naseem-kitchen.git
git push -u origin main
```

### Step 2 — Import to Vercel

1. Go to https://vercel.com and sign in (free account)
2. Click **"Add New… → Project"**
3. Import your `naseem-kitchen` GitHub repository
4. Before deploying, open **"Environment Variables"** and add:

| Name             | Value                    |
|------------------|--------------------------|
| `GEMINI_API_KEY` | `AIzaSy...your key here` |

5. Click **"Deploy"** 🎉

Your app will be live at `https://naseem-kitchen.vercel.app` (or similar).

---

## 💻 Local Development

```bash
npm install -g vercel    # one-time install
vercel dev               # starts local server with proxy working
```

Open http://localhost:3000

---

## Features

- 🔍 Search any dish from any cuisine worldwide
- 📋 Full ingredient list and step-by-step method
- 📖 Rich historical origins (2–3 detailed paragraphs)
- 🎬 Top 3 YouTube tutorials with in-app video player
- 📱 Fully responsive — mobile, tablet, desktop
- 🔒 API key stays server-side (never exposed in browser)
- 💸 100% free — Gemini free tier + Vercel free tier
