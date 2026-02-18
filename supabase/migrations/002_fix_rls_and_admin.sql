-- Fix RLS Policies for User Registration
-- This allows users to create their profile after authentication

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Allow users to insert their own profile (for registration)
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Allow users to join events
DROP POLICY IF EXISTS "Users can join events" ON event_volunteers;
CREATE POLICY "Users can join events" ON event_volunteers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own event participations" ON event_volunteers;
CREATE POLICY "Users can view own event participations" ON event_volunteers
  FOR SELECT USING (auth.uid() = user_id);

-- Allow users to apply for seminars
DROP POLICY IF EXISTS "Users can apply for seminars" ON seminar_applications;
CREATE POLICY "Users can apply for seminars" ON seminar_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own seminar applications" ON seminar_applications;
CREATE POLICY "Users can view own seminar applications" ON seminar_applications
  FOR SELECT USING (auth.uid() = user_id);

-- Allow everyone to view published seminars
DROP POLICY IF EXISTS "Seminars are viewable by everyone" ON seminars;
CREATE POLICY "Seminars are viewable by everyone" ON seminars
  FOR SELECT USING (true);

-- Allow users to view their own achievements
DROP POLICY IF EXISTS "Users can view own achievements" ON achievements;
CREATE POLICY "Users can view own achievements" ON achievements
  FOR SELECT USING (auth.uid() = user_id);

-- Create Admin User Function
-- First, you need to create the user in Supabase Auth Dashboard manually
-- Then run the INSERT statement below with the actual UUID

-- Instructions:
-- 1. Go to Supabase Dashboard -> Authentication -> Users
-- 2. Click "Add User" -> "Create new user"
-- 3. Email: admin123@gmail.com
-- 4. Password: admin123
-- 5. Copy the User UID that gets created
-- 6. Replace 'YOUR_ADMIN_UUID_HERE' below with that UUID
-- 7. Run this SQL

-- Uncomment and modify this after creating the auth user:
/*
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
  'YOUR_ADMIN_UUID_HERE', -- Replace with UUID from auth.users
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
*/










