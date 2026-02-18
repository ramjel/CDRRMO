-- Allow CDRRMO admin to view all event volunteers
-- This allows admin to see volunteer names in event details

-- Admin can view all event volunteers (for event management)
DROP POLICY IF EXISTS "CDRRMO admin can view all event volunteers" ON event_volunteers;

CREATE POLICY "CDRRMO admin can view all event volunteers"
ON event_volunteers
FOR SELECT
USING (auth.jwt()->>'email' = 'admin123@gmail.com');






