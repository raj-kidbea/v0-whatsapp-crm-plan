"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Phone, Video, MoreVertical, UserPlus, Archive, CheckCircle, Clock } from "lucide-react"
import type { Conversation, Contact, TeamMember } from "@/lib/types"

interface ConversationHeaderProps {
  conversation: Conversation & { contact?: Contact; assigned_agent?: TeamMember }
  onStatusChange: (status: string) => void
  onAssign: () => void
}

const statusLabels = {
  open: { label: "Open", color: "bg-emerald-100 text-emerald-700" },
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700" },
  resolved: { label: "Resolved", color: "bg-gray-100 text-gray-700" },
  archived: { label: "Archived", color: "bg-gray-100 text-gray-500" },
}

export function ConversationHeader({ conversation, onStatusChange, onAssign }: ConversationHeaderProps) {
  const status = statusLabels[conversation.status]

  return (
    <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-emerald-100 text-emerald-700">
            {conversation.contact?.name?.[0]?.toUpperCase() || conversation.contact?.phone_number?.[0] || "?"}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium text-foreground">
              {conversation.contact?.name || conversation.contact?.phone_number || "Unknown"}
            </p>
            <Badge variant="secondary" className={status.color}>
              {status.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{conversation.contact?.phone_number}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
          <Video className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onAssign}>
              <UserPlus className="mr-2 h-4 w-4" />
              Assign to agent
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onStatusChange("open")}>
              <Clock className="mr-2 h-4 w-4" />
              Mark as Open
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange("pending")}>
              <Clock className="mr-2 h-4 w-4" />
              Mark as Pending
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange("resolved")}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark as Resolved
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onStatusChange("archived")}>
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
