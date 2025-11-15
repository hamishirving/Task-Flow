-- Create user_role enum type
CREATE TYPE user_role AS ENUM ('admin', 'user');

-- Create organisations table
CREATE TABLE organisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create audit_logs table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create helper function to get user's organisation_id (bypasses RLS to prevent infinite recursion)
CREATE OR REPLACE FUNCTION auth_user_organisation_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  org_id UUID;
BEGIN
  SELECT organisation_id INTO org_id
  FROM users
  WHERE id = auth.uid()
  LIMIT 1;
  RETURN org_id;
END;
$$;

-- Enable Row Level Security on all tables
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Organisations: Allow authenticated users to insert during registration
CREATE POLICY "organisations_insert"
  ON organisations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Organisations: Users can only select their own organisation
CREATE POLICY "organisations_select"
  ON organisations
  FOR SELECT
  TO authenticated
  USING (id = auth_user_organisation_id());

-- Organisations: Users can only update their own organisation
CREATE POLICY "organisations_update"
  ON organisations
  FOR UPDATE
  TO authenticated
  USING (id = auth_user_organisation_id());

-- Organisations: Users can only delete their own organisation
CREATE POLICY "organisations_delete"
  ON organisations
  FOR DELETE
  TO authenticated
  USING (id = auth_user_organisation_id());

-- Users: Allow authenticated users to insert their own user record during registration
CREATE POLICY "users_insert"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Users: Users can only select users in their organisation
CREATE POLICY "users_select"
  ON users
  FOR SELECT
  TO authenticated
  USING (organisation_id = auth_user_organisation_id() OR id = auth.uid());

-- Users: Users can only update users in their organisation
CREATE POLICY "users_update"
  ON users
  FOR UPDATE
  TO authenticated
  USING (organisation_id = auth_user_organisation_id());

-- Users: Users can only delete users in their organisation
CREATE POLICY "users_delete"
  ON users
  FOR DELETE
  TO authenticated
  USING (organisation_id = auth_user_organisation_id());

-- Audit logs: Allow authenticated users to insert logs
CREATE POLICY "audit_logs_insert"
  ON audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Audit logs: Users can only select logs for their organisation
CREATE POLICY "audit_logs_select"
  ON audit_logs
  FOR SELECT
  TO authenticated
  USING (organisation_id = auth_user_organisation_id());

-- Audit logs: Users can only update logs for their organisation
CREATE POLICY "audit_logs_update"
  ON audit_logs
  FOR UPDATE
  TO authenticated
  USING (organisation_id = auth_user_organisation_id());

-- Audit logs: Users can only delete logs for their organisation
CREATE POLICY "audit_logs_delete"
  ON audit_logs
  FOR DELETE
  TO authenticated
  USING (organisation_id = auth_user_organisation_id());

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_organisations_updated_at
  BEFORE UPDATE ON organisations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

