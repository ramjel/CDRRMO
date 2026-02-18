# ⚡ Quick Deploy Guide (5 Minutes)

## Fastest Way to Share Your App

### Step 1: Push to GitHub (2 min)

```bash
# If not already initialized
git init
git add .
git commit -m "Ready for deployment"

# Create repo on GitHub.com, then:
git remote add origin https://github.com/YOUR_USERNAME/capstone2.git
git push -u origin main
```

### Step 2: Deploy to Vercel (3 min)

1. Go to **https://vercel.com**
2. Click **"Sign Up"** → Use GitHub
3. Click **"New Project"**
4. Select your repository
5. Add these environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

6. Click **"Deploy"**

### Step 3: Share! 🎉

Your app is live at: `https://your-project.vercel.app`

**Share this URL with your groupmates!**

---

## For Local Testing (ngrok)

If you want to use your laptop as server:

```bash
# Terminal 1: Start app
npm run build
npm start

# Terminal 2: Expose with ngrok
npx ngrok http 3000

# Share the ngrok URL (e.g., https://abc123.ngrok.io)
```

**Note**: ngrok free URLs change each time. Vercel is better for sharing!

---

## That's It! 🚀

Your app is now:
- ✅ Live on the internet
- ✅ Shareable with groupmates
- ✅ Still editable via GitHub
- ✅ Auto-deploys on every push

