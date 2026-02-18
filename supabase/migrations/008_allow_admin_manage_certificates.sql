-- Allow CDRRMO admin to view and update all certificates
-- Run this in Supabase SQL Editor after updating your project.

-- Admin can view all certificates (for verification)
DROP POLICY IF EXISTS "CDRRMO admin can view all certificates" ON certificates;

CREATE POLICY "CDRRMO admin can view all certificates"
ON certificates
FOR SELECT
USING (auth.jwt()->>'email' = 'admin123@gmail.com');

-- Admin can update all certificates (for approval/rejection)
DROP POLICY IF EXISTS "CDRRMO admin can update all certificates" ON certificates;

CREATE POLICY "CDRRMO admin can update all certificates"
ON certificates
FOR UPDATE
USING (auth.jwt()->>'email' = 'admin123@gmail.com');

-- Admin can view all users (for user management)
DROP POLICY IF EXISTS "CDRRMO admin can view all users" ON users;

CREATE POLICY "CDRRMO admin can view all users"
ON users
FOR SELECT
USING (auth.jwt()->>'email' = 'admin123@gmail.com');

-- Admin can update all users (for status changes)
DROP POLICY IF EXISTS "CDRRMO admin can update all users" ON users;

CREATE POLICY "CDRRMO admin can update all users"
ON users
FOR UPDATE
USING (auth.jwt()->>'email' = 'admin123@gmail.com');

