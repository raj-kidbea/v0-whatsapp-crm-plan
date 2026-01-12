import { AppLayout } from "@/components/layout/app-layout"
import { StatsCard } from "@/components/dashboard/stats-card"
import { RecentConversations } from "@/components/dashboard/recent-conversations"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { MessageChart } from "@/components/dashboard/message-chart"
import { Users, MessageCircle, Send, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

// Generate mock chart data
function generateChartData() {
  const data = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    data.push({
      date: date.toLocaleDateString("en-US", { weekday: "short" }),
      inbound: Math.floor(Math.random() * 50) + 20,
      outbound: Math.floor(Math.random() * 40) + 15,
    })
  }
  return data
}

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get user's team member info to find organization
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch team member to get organization_id
  const { data: teamMember } = await supabase
    .from("team_members")
    .select("organization_id")
    .eq("user_id", user?.id)
    .single()

  // Fetch stats
  const [contactsResult, conversationsResult, openConversationsResult] = await Promise.all([
    supabase
      .from("contacts")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", teamMember?.organization_id),
    supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", teamMember?.organization_id),
    supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", teamMember?.organization_id)
      .eq("status", "open"),
  ])

  // Fetch recent conversations
  const { data: recentConversations } = await supabase
    .from("conversations")
    .select(`
      id,
      last_message_preview,
      last_message_at,
      status,
      unread_count,
      contact:contacts(name, phone_number)
    `)
    .eq("organization_id", teamMember?.organization_id)
    .order("last_message_at", { ascending: false })
    .limit(5)

  const chartData = generateChartData()

  // Mock activity data (in production, this would come from an activity log table)
  const mockActivities = [
    {
      id: "1",
      type: "message" as const,
      description: "New message from +1 234 567 890",
      created_at: new Date().toISOString(),
    },
    {
      id: "2",
      type: "contact" as const,
      description: "New contact added: John Doe",
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: "3",
      type: "resolved" as const,
      description: "Conversation with Maria resolved",
      created_at: new Date(Date.now() - 7200000).toISOString(),
    },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s an overview of your WhatsApp CRM.</p>
        </div>

        {/* Stats cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Contacts"
            value={contactsResult.count || 0}
            change="+12% from last month"
            changeType="positive"
            icon={Users}
          />
          <StatsCard
            title="Total Conversations"
            value={conversationsResult.count || 0}
            change="+8% from last month"
            changeType="positive"
            icon={MessageCircle}
          />
          <StatsCard
            title="Open Conversations"
            value={openConversationsResult.count || 0}
            change="5 need attention"
            changeType="neutral"
            icon={Send}
          />
          <StatsCard
            title="Avg. Response Time"
            value="2.4m"
            change="-15% improvement"
            changeType="positive"
            icon={Clock}
          />
        </div>

        {/* Charts and lists */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <MessageChart data={chartData} />
          </div>
          <div>
            <ActivityFeed activities={mockActivities} />
          </div>
        </div>

        {/* Recent conversations */}
        <RecentConversations
          conversations={
            recentConversations?.map((c) => ({
              id: c.id,
              contact: {
                name: (c.contact as { name: string; phone_number: string })?.name || "",
                phone_number: (c.contact as { name: string; phone_number: string })?.phone_number || "",
              },
              last_message_preview: c.last_message_preview || "",
              last_message_at: c.last_message_at || new Date().toISOString(),
              status: c.status,
              unread_count: c.unread_count,
            })) || []
          }
        />
      </div>
    </AppLayout>
  )
}
