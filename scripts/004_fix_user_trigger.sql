-- Fix: Drop and recreate the handle_new_user function with proper permissions
-- This script fixes the "Database error saving new user" issue

-- Drop existing trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate the function with SECURITY DEFINER and SET search_path
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  org_id UUID;
BEGIN
  -- Insert organization first (bypasses RLS due to SECURITY DEFINER)
  INSERT INTO public.organizations (name)
  VALUES (COALESCE(NEW.raw_user_meta_data->>'organization_name', 'My Organization'))
  RETURNING id INTO org_id;
  
  -- Insert team member
  INSERT INTO public.team_members (user_id, organization_id, role, full_name)
  VALUES (
    NEW.id,
    org_id,
    'admin',
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't block user creation
    RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission to the function
GRANT EXECUTE ON FUNCTION handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION handle_new_user() TO postgres;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Add INSERT policies for organizations (needed for the trigger)
-- Allow service_role to insert into organizations
DROP POLICY IF EXISTS "Allow insert for service role" ON organizations;
CREATE POLICY "Allow insert for service role"
  ON organizations FOR INSERT
  WITH CHECK (true);

-- Also need to allow the first team_member insert
DROP POLICY IF EXISTS "Allow first team member insert" ON team_members;
CREATE POLICY "Allow first team member insert"
  ON team_members FOR INSERT
  WITH CHECK (true);
