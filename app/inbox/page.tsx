import { AppLayout } from "@/components/layout/app-layout"
import { InboxClient } from "./inbox-client"
import { getConversations } from "@/lib/actions/conversations"
import { createClient } from "@/lib/supabase/server"

export default async function InboxPage() {
  const conversations = await getConversations()

  // Get templates for quick replies
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: teamMember } = await supabase
    .from("team_members")
    .select("organization_id")
    .eq("user_id", user?.id)
    .single()

  const { data: templates } = await supabase
    .from("templates")
    .select("*")
    .eq("organization_id", teamMember?.organization_id)
    .eq("category", "quick_reply")

  return (
    <AppLayout>
      <InboxClient initialConversations={conversations} templates={templates || []} />
    </AppLayout>
  )
}
