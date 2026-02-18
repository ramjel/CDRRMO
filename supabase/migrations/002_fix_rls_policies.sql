-- Fix RLS Policies for User Registration
-- Allow users to insert their own profile after authentication
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to insert their own profile (for registration)
-- This policy allows authenticated users to create their profile
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to view their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON users;
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Allow users to update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Allow public to view published events
DROP POLICY IF EXISTS "Events are viewable by everyone" ON events;
CREATE POLICY "Events are viewable by everyone" ON events
  FOR SELECT USING (status = 'published' OR status = 'ongoing');

-- Allow authenticated users to join events
CREATE POLICY "Users can join events" ON event_volunteers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own event participations" ON event_volunteers
  FOR SELECT USING (auth.uid() = user_id);

-- Allow users to apply for seminars
CREATE POLICY "Users can apply for seminars" ON seminar_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own seminar applications" ON seminar_applications
  FOR SELECT USING (auth.uid() = user_id);

-- Allow users to view seminars
CREATE POLICY "Seminars are viewable by everyone" ON seminars
  FOR SELECT USING (true);

-- Allow users to view achievements
CREATE POLICY "Users can view own achievements" ON achievements
  FOR SELECT USING (auth.uid() = user_id);










