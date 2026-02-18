# Admin User Setup Guide

## Fix RLS Policy Error

### Step 1: Run the RLS Fix Migration

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase/migrations/002_fix_rls_and_admin.sql`
4. Click **Run** or press Ctrl+Enter
5. This will fix the "row-level security policy" error

---

## Create Admin User

### Step 2: Create Admin User in Supabase Auth

1. Go to Supabase Dashboard
2. Navigate to **Authentication** → **Users**
3. Click **"Add User"** → **"Create new user"**
4. Fill in:
   - **Email**: `admin123@gmail.com`
   - **Password**: `admin123`
   - **Auto Confirm User**: ✅ Check this box
5. Click **"Create User"**
6. **Copy the User UID** (it will be shown after creation, looks like: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

### Step 3: Create Admin Profile

1. Go back to **SQL Editor** in Supabase
2. Run this SQL (replace `YOUR_ADMIN_UUID_HERE` with the UUID you copied):

```sql
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  date_of_birth,
  gender,
  phone,
  street_address,
  barangay,
  city,
  postal_code,
  user_status,
  points
) VALUES (
  'YOUR_ADMIN_UUID_HERE', -- Paste the UUID here
  'admin123@gmail.com',
  'Admin',
  'User',
  '1990-01-01',
  'Male',
  '09123456789',
  'City Hall',
  'City Hall',
  'Manila',
  '1000',
  'certified',
  0
) ON CONFLICT (id) DO NOTHING;
```

3. Click **Run**

### Step 4: Verify Admin User

1. Go to **Table Editor** → **users**
2. You should see the admin user with email `admin123@gmail.com`
3. The `user_status` should be `certified`

---

## Login as Admin

1. Go to your app: http://localhost:3000/login
2. Enter:
   - **Email**: `admin123@gmail.com`
   - **Password**: `admin123`
3. Click **Sign In**
4. You should be redirected to the dashboard

---

## Troubleshooting

### If you still get RLS errors:
- Make sure you ran the `002_fix_rls_and_admin.sql` migration
- Check that the policy exists: Go to **Authentication** → **Policies** → **users** table

### If admin login doesn't work:
- Verify the user exists in **Authentication** → **Users**
- Verify the profile exists in **Table Editor** → **users**
- Check that the UUID matches in both places

### If registration still fails:
- Make sure the RLS policy "Users can insert own profile" exists
- The policy should check: `auth.uid() = id`

---

## Quick SQL to Check Policies

Run this to see all policies on the users table:

```sql
SELECT * FROM pg_policies WHERE tablename = 'users';
```










