# CDRRMO Admin Account Setup

## Fix Registration Error

### Step 1: Run the Auto-Profile Creation Migration

1. Go to Supabase Dashboard → **SQL Editor**
2. Copy and paste the contents of `supabase/migrations/004_auto_create_user_profile.sql`
3. Click **Run**
4. This creates a trigger that automatically creates user profiles when users sign up

### Step 2: Update RLS Policies (if not done already)

1. In SQL Editor, run `supabase/migrations/002_fix_rls_and_admin.sql`
2. This ensures users can create their profiles

---

## Create CDRRMO Admin Account

### Step 3: Create Admin User in Supabase Auth

1. Go to Supabase Dashboard → **Authentication** → **Users**
2. Click **"Add User"** → **"Create new user"**
3. Fill in:
   - **Email**: `admin123@gmail.com`
   - **Password**: `admin123`
   - **Auto Confirm User**: ✅ Check this box
4. Click **"Create User"**
5. **Copy the User UID** (shown after creation)

### Step 4: Create CDRRMO Admin Profile

1. Go to **SQL Editor**
2. Open `supabase/migrations/005_create_cdrrmo_admin.sql`
3. Replace `YOUR_CDRRMO_ADMIN_UUID_HERE` with the UUID you copied
4. Run the SQL script
5. You should see the admin profile created with:
   - Name: CDRRMO Administrator
   - Status: certified
   - Email: admin123@gmail.com

### Step 5: Verify Admin Account

1. Go to **Table Editor** → **users**
2. Find the user with email `admin123@gmail.com`
3. Verify:
   - `user_status` = `certified`
   - `first_name` = `CDRRMO`
   - `last_name` = `Administrator`

---

## Login as CDRRMO Admin

1. Go to your app: http://localhost:3000/login
2. Enter:
   - **Email**: `admin123@gmail.com`
   - **Password**: `admin123`
3. Click **Sign In**
4. You should be logged in as CDRRMO Administrator

---

## Test Registration

After running the migrations, try registering a new user:

1. Go to http://localhost:3000/register
2. Fill out the registration form
3. Submit
4. Registration should work without RLS errors

---

## Troubleshooting

### Still getting RLS errors on registration?

1. **Check if trigger exists:**
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. **Check if function exists:**
   ```sql
   SELECT * FROM pg_proc WHERE proname = 'handle_new_user';
   ```

3. **Manually run the trigger creation:**
   - Run `004_auto_create_user_profile.sql` again

### Admin login not working?

1. Verify user exists in **Authentication** → **Users**
2. Verify profile exists in **Table Editor** → **users**
3. Check that UUID matches in both places
4. Try resetting password in Supabase Auth if needed

### Registration creates auth user but no profile?

1. Check Supabase logs: **Logs** → **Postgres Logs**
2. The trigger should automatically create the profile
3. If trigger fails, you can manually insert:
   ```sql
   INSERT INTO users (id, email, first_name, last_name, ...)
   VALUES ('user-uuid', 'email', 'First', 'Last', ...);
   ```

---

## Quick SQL Commands

### Check all policies on users table:
```sql
SELECT * FROM pg_policies WHERE tablename = 'users';
```

### Check if admin exists:
```sql
SELECT * FROM users WHERE email = 'admin123@gmail.com';
```

### Check trigger:
```sql
SELECT tgname, tgrelid::regclass 
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';
```










