import { AppLayout } from "@/components/layout/app-layout"
import { AnalyticsClient } from "./analytics-client"
import { createClient } from "@/lib/supabase/server"

async function getAnalyticsData() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: teamMember } = await supabase
    .from("team_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .single()

  if (!teamMember) throw new Error("No organization found")

  // Fetch various metrics
  const [contactsResult, conversationsResult, campaignsResult] = await Promise.all([
    supabase
      .from("contacts")
      .select("id, created_at", { count: "exact" })
      .eq("organization_id", teamMember.organization_id),
    supabase
      .from("conversations")
      .select("id, status, created_at", { count: "exact" })
      .eq("organization_id", teamMember.organization_id),
    supabase.from("campaigns").select("*").eq("organization_id", teamMember.organization_id).eq("status", "completed"),
  ])

  const { data: messagesData } = await supabase
    .from("messages")
    .select("id, direction, status, created_at, conversations!inner(organization_id)")
    .eq("conversations.organization_id", teamMember.organization_id)

  return {
    totalContacts: contactsResult.count || 0,
    totalConversations: conversationsResult.count || 0,
    conversations: conversationsResult.data || [],
    messages: messagesData || [],
    campaigns: campaignsResult.data || [],
  }
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <AppLayout>
      <AnalyticsClient data={data} />
    </AppLayout>
  )
}
