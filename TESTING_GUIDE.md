# Testing Guide - CDRRMO Volunteer Portal

## Quick Start Testing

### 1. Start the Development Server

The server should already be running. If not, run:
```bash
npm run dev
```

Open your browser and go to: **http://localhost:3000**

---

## What You Can Test Right Now (Without Supabase)

### ✅ Pages That Work Without Database:

1. **Landing Page** (`/`)
   - View the hero section
   - Click "Become a Volunteer" button
   - Click "Donate Now" button
   - Navigate through the page sections

2. **Donation Page** (`/donate`)
   - Choose between Cash or In-Kind donation
   - Fill out donation forms
   - See the UI flow (forms won't save without database)

3. **Login Page** (`/login`)
   - View the login form
   - Form validation works
   - (Won't actually log in without Supabase)

4. **Registration Page** (`/register`)
   - Test the 4-step registration form
   - Form validation
   - Step navigation
   - (Won't save without Supabase)

---

## What Requires Supabase Setup

These features need a Supabase database to work:

- ❌ User registration (saves to database)
- ❌ User login (authenticates with Supabase)
- ❌ Dashboard (loads user data)
- ❌ Donation submission (saves donations)
- ❌ Events (requires database)

---

## Testing Checklist

### Visual/UI Testing (No Database Needed)

- [ ] **Landing Page**
  - [ ] Hero section displays correctly
  - [ ] "Become a Volunteer" button works
  - [ ] "Donate Now" button works
  - [ ] All sections are visible
  - [ ] Page is responsive (try resizing browser)

- [ ] **Navigation**
  - [ ] Header displays correctly
  - [ ] Footer displays correctly
  - [ ] Links work (even if pages don't have full functionality)

- [ ] **Registration Form**
  - [ ] Step 1: Account info form displays
  - [ ] Password validation works
  - [ ] Can navigate to Step 2
  - [ ] Step 2: Personal info form displays
  - [ ] Can navigate to Step 3
  - [ ] Step 3: Address form displays (Philippines cities dropdown)
  - [ ] Can navigate to Step 4
  - [ ] Step 4: Contact info form displays
  - [ ] Form validation prevents submission with invalid data

- [ ] **Donation Forms**
  - [ ] Can select "Cash Donation"
  - [ ] Cash donation form displays
  - [ ] Can select "In-Kind Donation"
  - [ ] In-kind donation form displays
  - [ ] Can add multiple items in in-kind form
  - [ ] Forms are responsive

- [ ] **Mobile Responsiveness**
  - [ ] Test on mobile viewport (Chrome DevTools)
  - [ ] Forms are usable on mobile
  - [ ] Navigation works on mobile
  - [ ] Text is readable

---

## Setting Up Supabase (For Full Testing)

### Step 1: Create Supabase Account
1. Go to https://supabase.com
2. Sign up (free account)
3. Create a new project
4. Wait for project setup (~2 minutes)

### Step 2: Get Your Credentials
1. Go to Project Settings → API
2. Copy:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long string)
   - **service_role** key (keep secret!)

### Step 3: Update Environment Variables
1. Open `.env.local` file
2. Replace the placeholder values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-actual-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-actual-service-role-key
   ```

### Step 4: Set Up Database
1. Go to Supabase Dashboard → SQL Editor
2. Open `supabase/migrations/001_initial_schema.sql`
3. Copy the entire SQL script
4. Paste into SQL Editor
5. Click "Run" or press Ctrl+Enter
6. Wait for success message

### Step 5: Restart Dev Server
1. Stop the current server (Ctrl+C)
2. Run `npm run dev` again
3. Now you can test full functionality!

---

## Full Functionality Testing (After Supabase Setup)

### Registration & Login
- [ ] Register a new user
- [ ] Check Supabase dashboard → Authentication → Users (should see new user)
- [ ] Check Supabase dashboard → Table Editor → users (should see profile)
- [ ] Logout
- [ ] Login with registered credentials
- [ ] Should redirect to dashboard

### Dashboard
- [ ] Dashboard loads user information
- [ ] Stats display correctly
- [ ] Status card shows correct user status
- [ ] Quick action buttons work

### Donations
- [ ] Submit cash donation
- [ ] Check Supabase → donations table
- [ ] Submit in-kind donation
- [ ] Verify tracking ID generation

---

## Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution:** Make sure `.env.local` file exists and has correct values

### Issue: "Failed to fetch" errors
**Solution:** 
- Check Supabase project is active
- Verify API keys are correct
- Check browser console for specific errors

### Issue: Database errors
**Solution:**
- Make sure you ran the SQL migration script
- Check Supabase → Table Editor to see if tables exist

### Issue: Authentication not working
**Solution:**
- Check Supabase → Authentication → Settings
- Make sure email auth is enabled
- Check redirect URLs in Supabase settings

---

## Browser Testing

Test in multiple browsers:
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari (if on Mac)

---

## Next Steps After Testing

Once you've tested the basic functionality:
1. ✅ Events module with map integration
2. ✅ Profile page
3. ✅ Certificate submission
4. ✅ Seminar system
5. ✅ Admin panel

---

## Need Help?

If something doesn't work:
1. Check browser console (F12 → Console tab)
2. Check terminal for errors
3. Verify environment variables
4. Check Supabase dashboard for errors










