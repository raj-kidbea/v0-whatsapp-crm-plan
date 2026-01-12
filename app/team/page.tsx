import { AppLayout } from "@/components/layout/app-layout"
import { TeamClient } from "./team-client"
import { createClient } from "@/lib/supabase/server"

async function getTeamMembers() {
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

  const { data: members } = await supabase
    .from("team_members")
    .select("*")
    .eq("organization_id", teamMember.organization_id)
    .order("created_at", { ascending: true })

  return { members: members || [], currentRole: teamMember.role }
}

export default async function TeamPage() {
  const { members, currentRole } = await getTeamMembers()

  return (
    <AppLayout>
      <TeamClient initialMembers={members} currentRole={currentRole} />
    </AppLayout>
  )
}
