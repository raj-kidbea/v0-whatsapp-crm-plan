"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Users, MessageCircle, Clock, CheckCircle } from "lucide-react"
import type { Campaign } from "@/lib/types"

interface AnalyticsData {
  totalContacts: number
  totalConversations: number
  conversations: Array<{ id: string; status: string; created_at: string }>
  campaigns: Campaign[]
}

interface AnalyticsClientProps {
  data: AnalyticsData
}

// Generate mock data for charts
function generateMessageData() {
  const data = []
  const now = new Date()
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    data.push({
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      inbound: Math.floor(Math.random() * 100) + 30,
      outbound: Math.floor(Math.random() * 80) + 20,
    })
  }
  return data
}

function generateResponseTimeData() {
  return [
    { name: "< 1 min", value: 35, color: "#10b981" },
    { name: "1-5 min", value: 30, color: "#3b82f6" },
    { name: "5-30 min", value: 20, color: "#f59e0b" },
    { name: "> 30 min", value: 15, color: "#ef4444" },
  ]
}

function generateConversationStatusData(conversations: Array<{ status: string }>) {
  const statusCounts = conversations.reduce(
    (acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return [
    { name: "Open", value: statusCounts.open || 0, color: "#10b981" },
    { name: "Pending", value: statusCounts.pending || 0, color: "#f59e0b" },
    { name: "Resolved", value: statusCounts.resolved || 0, color: "#6b7280" },
    { name: "Archived", value: statusCounts.archived || 0, color: "#9ca3af" },
  ]
}

function generateAgentPerformanceData() {
  return [
    { name: "John", conversations: 45, avgResponseTime: 2.3, satisfaction: 4.8 },
    { name: "Sarah", conversations: 38, avgResponseTime: 1.8, satisfaction: 4.9 },
    { name: "Mike", conversations: 52, avgResponseTime: 3.1, satisfaction: 4.6 },
    { name: "Emma", conversations: 41, avgResponseTime: 2.0, satisfaction: 4.7 },
    { name: "Alex", conversations: 35, avgResponseTime: 2.5, satisfaction: 4.5 },
  ]
}

export function AnalyticsClient({ data }: AnalyticsClientProps) {
  const messageData = generateMessageData()
  const responseTimeData = generateResponseTimeData()
  const conversationStatusData = generateConversationStatusData(data.conversations)
  const agentPerformanceData = generateAgentPerformanceData()

  // Calculate totals from message data
  const totalInbound = messageData.reduce((acc, d) => acc + d.inbound, 0)
  const totalOutbound = messageData.reduce((acc, d) => acc + d.outbound, 0)

  // Campaign metrics
  const campaignMetrics = data.campaigns.reduce(
    (acc, c) => ({
      totalSent: acc.totalSent + c.sent_count,
      totalDelivered: acc.totalDelivered + c.delivered_count,
      totalRead: acc.totalRead + c.read_count,
      totalReplied: acc.totalReplied + c.replied_count,
    }),
    { totalSent: 0, totalDelivered: 0, totalRead: 0, totalReplied: 0 },
  )

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">Track your WhatsApp CRM performance and metrics</p>
      </div>

      {/* Overview stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Contacts</p>
                <p className="text-3xl font-semibold">{data.totalContacts}</p>
              </div>
              <div className="rounded-lg bg-emerald-100 p-3">
                <Users className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Messages (30d)</p>
                <p className="text-3xl font-semibold">{totalInbound + totalOutbound}</p>
              </div>
              <div className="rounded-lg bg-blue-100 p-3">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response Time</p>
                <p className="text-3xl font-semibold">2.4m</p>
              </div>
              <div className="rounded-lg bg-yellow-100 p-3">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Resolution Rate</p>
                <p className="text-3xl font-semibold">94%</p>
              </div>
              <div className="rounded-lg bg-green-100 p-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different analytics views */}
      <Tabs defaultValue="messages" className="space-y-4">
        <TabsList>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="team">Team Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Message Volume (Last 30 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={messageData}>
                      <defs>
                        <linearGradient id="colorInbound" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorOutbound" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                      <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="inbound"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#colorInbound)"
                        name="Inbound"
                      />
                      <Area
                        type="monotone"
                        dataKey="outbound"
                        stroke="#3b82f6"
                        fillOpacity={1}
                        fill="url(#colorOutbound)"
                        name="Outbound"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Response Time Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={responseTimeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {responseTimeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="conversations" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Conversation Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={conversationStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {conversationStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Conversations by Day</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { day: "Mon", count: 45 },
                        { day: "Tue", count: 52 },
                        { day: "Wed", count: 49 },
                        { day: "Thu", count: 63 },
                        { day: "Fri", count: 58 },
                        { day: "Sat", count: 31 },
                        { day: "Sun", count: 24 },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                      <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                        }}
                      />
                      <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-semibold text-foreground">{campaignMetrics.totalSent}</p>
                <p className="text-sm text-muted-foreground">Total Sent</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-semibold text-foreground">{campaignMetrics.totalDelivered}</p>
                <p className="text-sm text-muted-foreground">Delivered</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-semibold text-foreground">{campaignMetrics.totalRead}</p>
                <p className="text-sm text-muted-foreground">Read</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-semibold text-foreground">{campaignMetrics.totalReplied}</p>
                <p className="text-sm text-muted-foreground">Replied</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Campaign Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {data.campaigns.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No completed campaigns yet</p>
              ) : (
                <div className="space-y-4">
                  {data.campaigns.slice(0, 5).map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <p className="text-sm text-muted-foreground">{campaign.total_recipients} recipients</p>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <div className="text-center">
                          <p className="font-medium">{campaign.delivered_count}</p>
                          <p className="text-muted-foreground">Delivered</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">
                            {campaign.delivered_count > 0
                              ? ((campaign.read_count / campaign.delivered_count) * 100).toFixed(0)
                              : 0}
                            %
                          </p>
                          <p className="text-muted-foreground">Read Rate</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">
                            {campaign.delivered_count > 0
                              ? ((campaign.replied_count / campaign.delivered_count) * 100).toFixed(0)
                              : 0}
                            %
                          </p>
                          <p className="text-muted-foreground">Reply Rate</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Agent Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentPerformanceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="conversations" fill="#10b981" name="Conversations" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="rounded-lg border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Agent</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Conversations</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Avg Response</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Satisfaction</th>
                </tr>
              </thead>
              <tbody>
                {agentPerformanceData.map((agent) => (
                  <tr key={agent.name} className="border-b last:border-0">
                    <td className="px-4 py-3 font-medium">{agent.name}</td>
                    <td className="px-4 py-3">{agent.conversations}</td>
                    <td className="px-4 py-3">{agent.avgResponseTime}m</td>
                    <td className="px-4 py-3">{agent.satisfaction}/5</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
