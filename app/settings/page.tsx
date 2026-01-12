import { AppLayout } from "@/components/layout/app-layout"
import { SettingsClient } from "./settings-client"
import { createClient } from "@/lib/supabase/server"

async function getOrganization() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: teamMember } = await supabase
    .from("team_members")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .single()

  if (!teamMember) throw new Error("No organization found")

  const { data: organization } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", teamMember.organization_id)
    .single()

  return { organization, role: teamMember.role }
}

export default async function SettingsPage() {
  const { organization, role } = await getOrganization()

  return (
    <AppLayout>
      <SettingsClient organization={organization} userRole={role} />
    </AppLayout>
  )
}
