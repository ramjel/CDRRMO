-- Create CDRRMO Admin Account
-- This script helps you create the CDRRMO admin account

-- Step 1: Create the auth user in Supabase Dashboard
-- Go to: Authentication -> Users -> Add User -> Create new user
-- Email: admin123@gmail.com
-- Password: admin123
-- Auto Confirm User: ✅ Checked
-- Copy the User UID after creation

-- Step 2: Run this SQL with the actual UUID
-- Replace 'YOUR_CDRRMO_ADMIN_UUID_HERE' with the UUID from Step 1

-- Create CDRRMO Admin Profile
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
  'YOUR_CDRRMO_ADMIN_UUID_HERE', -- Replace with UUID from auth.users
  'admin123@gmail.com',
  'CDRRMO',
  'Administrator',
  '1980-01-01',
  'Male',
  '09123456789',
  'City Hall Complex',
  'City Hall',
  'Manila',
  '1000',
  'certified',
  0
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  user_status = 'certified';

-- Verify the admin was created
SELECT id, email, first_name, last_name, user_status 
FROM users 
WHERE email = 'admin123@gmail.com';










