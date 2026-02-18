# 🚀 Free Deployment Guide - CDRRMO Volunteer Portal

This guide provides **multiple free deployment options** for sharing your app with groupmates while keeping it editable.

## 📋 Prerequisites

- ✅ Supabase account (free tier) - Already set up
- ✅ GitHub account (free)
- ✅ Node.js installed on your laptop

---

## 🎯 Option 1: Vercel Deployment (RECOMMENDED - Best for Sharing)

**Why Vercel?**
- ✅ **100% FREE** for personal projects
- ✅ Automatic deployments from GitHub
- ✅ Custom domain support
- ✅ Fast global CDN
- ✅ Easy to share with groupmates
- ✅ Still editable via GitHub

### Step 1: Push Code to GitHub

```bash
# Initialize git (if not already done)
git init

# Create .gitignore (if not exists)
echo "node_modules
.next
.env.local
.env*.local
out
dist" > .gitignore

# Add all files
git add .

# Commit
git commit -m "Initial commit - CDRRMO Volunteer Portal"

# Create repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/capstone2.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click **"New Project"**
4. Import your repository
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Step 3: Add Environment Variables

In Vercel project settings → Environment Variables, add:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

### Step 4: Deploy!

Click **"Deploy"** - Your app will be live in ~2 minutes!

**Share URL**: `https://your-project.vercel.app`

### Step 5: Continuous Deployment

- **Edit code** → Push to GitHub → **Auto-deploys** to Vercel
- Groupmates can clone, edit, and push changes
- Everyone sees updates automatically

---

## 🖥️ Option 2: Local Server + ngrok (Laptop as Server)

**Why ngrok?**
- ✅ FREE tier available
- ✅ Your laptop is the server
- ✅ Full control
- ✅ Easy to test locally

### Step 1: Install ngrok

```bash
# Download from https://ngrok.com/download
# Or use npm:
npm install -g ngrok
```

### Step 2: Start Your Next.js App

```bash
# Build the app
npm run build

# Start production server
npm start
# App runs on http://localhost:3000
```

### Step 3: Expose with ngrok

```bash
# In a new terminal
ngrok http 3000
```

You'll get a URL like: `https://abc123.ngrok.io`

### Step 4: Share the ngrok URL

Share `https://abc123.ngrok.io` with your groupmates!

**⚠️ Note**: 
- Free ngrok URLs change every time you restart
- Your laptop must stay on and connected to internet
- Consider upgrading for static URL ($8/month)

### Step 5: Update Environment Variables

Update `.env.local`:
```
NEXT_PUBLIC_APP_URL=https://your-ngrok-url.ngrok.io
```

---

## 🐳 Option 3: Railway (Alternative Free Option)

**Why Railway?**
- ✅ $5 free credit monthly
- ✅ Easy deployment
- ✅ Auto-deploys from GitHub

### Steps:

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click **"New Project"** → **"Deploy from GitHub"**
4. Select your repository
5. Add environment variables (same as Vercel)
6. Deploy!

**Share URL**: `https://your-project.up.railway.app`

---

## 📱 Option 4: Keep Electron + Deploy Web Version

You can have **both**:
- **Electron app** for local use
- **Web version** on Vercel for sharing

### Setup:

1. Deploy web version to Vercel (Option 1)
2. Keep Electron for local development
3. Update Electron to point to Vercel URL in production:

```javascript
// electron.js - Update production URL
const url = isDev
  ? "http://localhost:3000"
  : "https://your-project.vercel.app"; // Use Vercel URL
```

---

## 🔧 Configuration for All Options

### Update Next.js Config for Production

Your `next.config.ts` is already configured! ✅

### Database Setup

1. **Supabase is already cloud-hosted** ✅
2. Make sure RLS policies are set correctly
3. Run all migrations in Supabase SQL Editor

### Environment Variables Checklist

Create `.env.production` for production:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_APP_URL=https://your-deployed-url.com
```

---

## 👥 Sharing with Groupmates

### Option A: GitHub Collaboration (Recommended)

1. Add groupmates as **collaborators** on GitHub repo
2. They clone: `git clone https://github.com/YOUR_USERNAME/capstone2.git`
3. They edit and push changes
4. Changes auto-deploy (if using Vercel)

### Option B: Shared Access

1. Share Vercel project URL
2. Add groupmates to Vercel team (free)
3. Everyone can deploy and see changes

---

## 🎨 Recommended Setup

**Best for Capstone Project:**

```
┌─────────────────────────────────────┐
│  GitHub Repository                  │
│  (Source code, editable)            │
└──────────────┬──────────────────────┘
               │
               ├───► Vercel (Web App)
               │     https://your-app.vercel.app
               │     ✅ Shareable with groupmates
               │
               └───► Electron (Local)
                     ✅ For local testing
                     ✅ Desktop app experience
```

---

## 🚀 Quick Start (Vercel - Recommended)

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push

# 2. Go to vercel.com
# 3. Import repository
# 4. Add environment variables
# 5. Deploy!

# Done! Share the URL with groupmates
```

---

## 📝 Notes

- **Vercel** is best for sharing and collaboration
- **ngrok** is best if you want laptop as server
- **Railway** is alternative if Vercel doesn't work
- **Electron** can work alongside web deployment

---

## 🆘 Troubleshooting

### Build Fails on Vercel
- Check environment variables are set
- Ensure `package.json` has correct build script
- Check build logs in Vercel dashboard

### ngrok URL Not Working
- Make sure Next.js app is running (`npm start`)
- Check ngrok is running (`ngrok http 3000`)
- Verify firewall allows connections

### Database Connection Issues
- Verify Supabase URL and keys are correct
- Check RLS policies allow public access where needed
- Ensure migrations are run

---

## ✅ Checklist Before Deployment

- [ ] Code pushed to GitHub
- [ ] Environment variables ready
- [ ] Database migrations run
- [ ] Build works locally (`npm run build`)
- [ ] Test production build (`npm start`)
- [ ] Admin account created in Supabase
- [ ] RLS policies configured

---

**Ready to deploy? Start with Option 1 (Vercel) - it's the easiest and best for sharing!** 🎉

