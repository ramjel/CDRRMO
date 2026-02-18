-- Allow CDRRMO admin to create and manage events
-- Run this in Supabase SQL Editor, or via `supabase db push`, after updating your project.

-- This policy allows only the CDRRMO admin account (admin123@gmail.com)
-- to INSERT, UPDATE, and DELETE rows in the `events` table.
-- It uses the email claim from the authenticated user's JWT.

DROP POLICY IF EXISTS "CDRRMO admin can manage events" ON events;

CREATE POLICY "CDRRMO admin can manage events"
ON events
FOR ALL
USING (auth.jwt()->>'email' = 'admin123@gmail.com')
WITH CHECK (auth.jwt()->>'email' = 'admin123@gmail.com');








