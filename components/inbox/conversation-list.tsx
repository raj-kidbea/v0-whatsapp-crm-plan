"use client"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import type { Conversation, Contact, TeamMember } from "@/lib/types"

interface ConversationWithDetails extends Conversation {
  contact?: Contact
  assigned_agent?: TeamMember
}

interface ConversationListProps {
  conversations: ConversationWithDetails[]
  selectedId?: string
  onSelect: (conversation: ConversationWithDetails) => void
}

const statusColors = {
  open: "bg-emerald-500",
  pending: "bg-yellow-500",
  resolved: "bg-gray-400",
  archived: "bg-gray-300",
}

export function ConversationList({ conversations, selectedId, onSelect }: ConversationListProps) {
  return (
    <div className="flex flex-col">
      {conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <p>No conversations yet</p>
        </div>
      ) : (
        conversations.map((conversation) => (
          <button
            key={conversation.id}
            onClick={() => onSelect(conversation)}
            className={cn(
              "flex items-start gap-3 border-b border-border p-4 text-left transition-colors hover:bg-muted/50",
              selectedId === conversation.id && "bg-muted",
            )}
          >
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm">
                  {conversation.contact?.name?.[0]?.toUpperCase() || conversation.contact?.phone_number?.[0] || "?"}
                </AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card",
                  statusColors[conversation.status],
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-foreground truncate">
                  {conversation.contact?.name || conversation.contact?.phone_number || "Unknown"}
                </p>
                <span className="text-xs text-muted-foreground shrink-0">
                  {conversation.last_message_at
                    ? formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: false })
                    : ""}
                </span>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {conversation.last_message_preview || "No messages"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                {conversation.unread_count > 0 && (
                  <Badge className="bg-emerald-600 hover:bg-emerald-600 h-5 px-1.5 text-xs">
                    {conversation.unread_count}
                  </Badge>
                )}
                {conversation.assigned_agent && (
                  <span className="text-xs text-muted-foreground">
                    {conversation.assigned_agent.full_name?.split(" ")[0]}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  )
}
