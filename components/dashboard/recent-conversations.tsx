import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface Conversation {
  id: string
  contact: {
    name: string
    phone_number: string
  }
  last_message_preview: string
  last_message_at: string
  status: string
  unread_count: number
}

interface RecentConversationsProps {
  conversations: Conversation[]
}

export function RecentConversations({ conversations }: RecentConversationsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Recent Conversations</CardTitle>
        <a href="/inbox" className="text-sm text-emerald-600 hover:underline">
          View all
        </a>
      </CardHeader>
      <CardContent className="space-y-4">
        {conversations.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">No conversations yet</p>
        ) : (
          conversations.map((conversation) => (
            <div
              key={conversation.id}
              className="flex items-start gap-3 rounded-lg p-2 hover:bg-muted/50 transition-colors"
            >
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm">
                  {conversation.contact.name?.[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground truncate">
                    {conversation.contact.name || conversation.contact.phone_number}
                  </p>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground truncate">{conversation.last_message_preview}</p>
              </div>
              {conversation.unread_count > 0 && (
                <Badge className="bg-emerald-600 hover:bg-emerald-600 shrink-0">{conversation.unread_count}</Badge>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
