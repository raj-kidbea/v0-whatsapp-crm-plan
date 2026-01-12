import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, UserPlus, Megaphone, CheckCircle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Activity {
  id: string
  type: "message" | "contact" | "campaign" | "resolved"
  description: string
  created_at: string
}

interface ActivityFeedProps {
  activities: Activity[]
}

const activityIcons = {
  message: MessageCircle,
  contact: UserPlus,
  campaign: Megaphone,
  resolved: CheckCircle,
}

const activityColors = {
  message: "bg-blue-100 text-blue-600",
  contact: "bg-emerald-100 text-emerald-600",
  campaign: "bg-purple-100 text-purple-600",
  resolved: "bg-green-100 text-green-600",
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const Icon = activityIcons[activity.type]
            return (
              <div key={activity.id} className="flex items-start gap-3">
                <div className={`rounded-full p-2 ${activityColors[activity.type]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
