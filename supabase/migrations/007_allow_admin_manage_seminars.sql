-- Allow CDRRMO admin to create and manage seminars
-- Run this in Supabase SQL Editor after updating your project.

-- This policy allows only the CDRRMO admin account (admin123@gmail.com)
-- to INSERT, UPDATE, and DELETE rows in the `seminars` table.

DROP POLICY IF EXISTS "CDRRMO admin can manage seminars" ON seminars;

CREATE POLICY "CDRRMO admin can manage seminars"
ON seminars
FOR ALL
USING (auth.jwt()->>'email' = 'admin123@gmail.com')
WITH CHECK (auth.jwt()->>'email' = 'admin123@gmail.com');







