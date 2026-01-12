-- Enable Row Level Security on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_recipients ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's organization IDs
CREATE OR REPLACE FUNCTION get_user_organization_ids()
RETURNS UUID[] AS $$
  SELECT ARRAY_AGG(organization_id)
  FROM team_members
  WHERE user_id = auth.uid() AND is_active = true;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function to check if user is admin/manager in org
CREATE OR REPLACE FUNCTION is_org_admin_or_manager(org_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM team_members
    WHERE user_id = auth.uid()
    AND organization_id = org_id
    AND role IN ('admin', 'manager')
    AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Organizations policies
CREATE POLICY "Users can view their organizations"
  ON organizations FOR SELECT
  USING (id = ANY(get_user_organization_ids()));

CREATE POLICY "Admins can update their organizations"
  ON organizations FOR UPDATE
  USING (is_org_admin_or_manager(id));

-- Team members policies
CREATE POLICY "Users can view team members in their org"
  ON team_members FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Admins can insert team members"
  ON team_members FOR INSERT
  WITH CHECK (is_org_admin_or_manager(organization_id));

CREATE POLICY "Admins can update team members"
  ON team_members FOR UPDATE
  USING (is_org_admin_or_manager(organization_id));

CREATE POLICY "Admins can delete team members"
  ON team_members FOR DELETE
  USING (is_org_admin_or_manager(organization_id));

-- Departments policies
CREATE POLICY "Users can view departments in their org"
  ON departments FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Admins can manage departments"
  ON departments FOR ALL
  USING (is_org_admin_or_manager(organization_id));

-- Tags policies
CREATE POLICY "Users can view tags in their org"
  ON tags FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can manage tags in their org"
  ON tags FOR ALL
  USING (organization_id = ANY(get_user_organization_ids()));

-- Contacts policies
CREATE POLICY "Users can view contacts in their org"
  ON contacts FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can insert contacts in their org"
  ON contacts FOR INSERT
  WITH CHECK (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can update contacts in their org"
  ON contacts FOR UPDATE
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Admins can delete contacts"
  ON contacts FOR DELETE
  USING (is_org_admin_or_manager(organization_id));

-- Contact tags policies
CREATE POLICY "Users can view contact tags"
  ON contact_tags FOR SELECT
  USING (
    contact_id IN (
      SELECT id FROM contacts WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

CREATE POLICY "Users can manage contact tags"
  ON contact_tags FOR ALL
  USING (
    contact_id IN (
      SELECT id FROM contacts WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

-- Conversations policies
CREATE POLICY "Users can view conversations in their org"
  ON conversations FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can insert conversations"
  ON conversations FOR INSERT
  WITH CHECK (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can update conversations in their org"
  ON conversations FOR UPDATE
  USING (organization_id = ANY(get_user_organization_ids()));

-- Messages policies
CREATE POLICY "Users can view messages in their conversations"
  ON messages FOR SELECT
  USING (
    conversation_id IN (
      SELECT id FROM conversations WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

CREATE POLICY "Users can insert messages"
  ON messages FOR INSERT
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM conversations WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

CREATE POLICY "Users can update messages"
  ON messages FOR UPDATE
  USING (
    conversation_id IN (
      SELECT id FROM conversations WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

-- Templates policies
CREATE POLICY "Users can view templates in their org"
  ON templates FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Users can manage templates in their org"
  ON templates FOR ALL
  USING (organization_id = ANY(get_user_organization_ids()));

-- Campaigns policies
CREATE POLICY "Users can view campaigns in their org"
  ON campaigns FOR SELECT
  USING (organization_id = ANY(get_user_organization_ids()));

CREATE POLICY "Admins/managers can manage campaigns"
  ON campaigns FOR ALL
  USING (is_org_admin_or_manager(organization_id));

-- Campaign recipients policies
CREATE POLICY "Users can view campaign recipients"
  ON campaign_recipients FOR SELECT
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE organization_id = ANY(get_user_organization_ids())
    )
  );

CREATE POLICY "System can manage campaign recipients"
  ON campaign_recipients FOR ALL
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE organization_id = ANY(get_user_organization_ids())
    )
  );
