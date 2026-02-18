-- Create Admin User
-- This script creates an admin user with email: admin123@gmail.com and password: admin123
-- Note: You need to run this AFTER creating the user in Supabase Auth

-- First, create the user in Supabase Auth (do this manually in Supabase Dashboard)
-- Then run this SQL to create the profile

-- Function to create admin user profile
-- Replace 'USER_UUID_HERE' with the actual UUID from auth.users after creating the user
-- You can find the UUID in Supabase Dashboard -> Authentication -> Users

-- After creating the user in Auth, insert their profile:
-- INSERT INTO users (
--   id,
--   email,
--   first_name,
--   last_name,
--   date_of_birth,
--   gender,
--   phone,
--   street_address,
--   barangay,
--   city,
--   postal_code,
--   user_status,
--   points
-- ) VALUES (
--   'USER_UUID_HERE', -- Replace with actual UUID from auth.users
--   'admin123@gmail.com',
--   'Admin',
--   'User',
--   '1990-01-01',
--   'Male',
--   '09123456789',
--   'City Hall',
--   'City Hall',
--   'Manila',
--   '1000',
--   'certified',
--   0
-- );

-- Alternative: Create a function to automatically create profile when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, first_name, last_name, date_of_birth, gender, phone, street_address, barangay, city, postal_code, user_status, points)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'date_of_birth')::date, '1990-01-01'),
    COALESCE(NEW.raw_user_meta_data->>'gender', 'Other'),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'street_address', ''),
    COALESCE(NEW.raw_user_meta_data->>'barangay', ''),
    COALESCE(NEW.raw_user_meta_data->>'city', ''),
    COALESCE(NEW.raw_user_meta_data->>'postal_code', ''),
    'unverified',
    0
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();










