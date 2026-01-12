"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, MessageCircle, Trash2, Edit } from "lucide-react"
import type { Contact, Tag } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"

interface ContactListProps {
  contacts: (Contact & { tags?: Tag[] })[]
  selectedIds: string[]
  onSelect: (id: string) => void
  onSelectAll: () => void
  onEdit: (contact: Contact) => void
  onDelete: (id: string) => void
  onStartConversation: (contact: Contact) => void
}

export function ContactList({
  contacts,
  selectedIds,
  onSelect,
  onSelectAll,
  onEdit,
  onDelete,
  onStartConversation,
}: ContactListProps) {
  const allSelected = contacts.length > 0 && selectedIds.length === contacts.length

  return (
    <div className="rounded-lg border border-border bg-card">
      {/* Table header */}
      <div className="flex items-center gap-4 border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground">
        <Checkbox checked={allSelected} onCheckedChange={onSelectAll} aria-label="Select all" />
        <div className="flex-1">Contact</div>
        <div className="w-40">Phone</div>
        <div className="w-32">Tags</div>
        <div className="w-32">Added</div>
        <div className="w-20" />
      </div>

      {/* Table body */}
      {contacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <p>No contacts found</p>
          <p className="text-sm">Add your first contact to get started</p>
        </div>
      ) : (
        contacts.map((contact) => (
          <div
            key={contact.id}
            className="flex items-center gap-4 border-b border-border px-4 py-3 last:border-0 hover:bg-muted/50 transition-colors"
          >
            <Checkbox
              checked={selectedIds.includes(contact.id)}
              onCheckedChange={() => onSelect(contact.id)}
              aria-label={`Select ${contact.name}`}
            />
            <div className="flex flex-1 items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm">
                  {contact.name?.[0]?.toUpperCase() || contact.phone_number[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{contact.name || "Unknown"}</p>
                {contact.email && <p className="text-sm text-muted-foreground">{contact.email}</p>}
              </div>
            </div>
            <div className="w-40 text-sm text-muted-foreground">{contact.phone_number}</div>
            <div className="w-32 flex flex-wrap gap-1">
              {contact.tags?.slice(0, 2).map((tag) => (
                <Badge
                  key={tag.id}
                  variant="secondary"
                  className="text-xs"
                  style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                >
                  {tag.name}
                </Badge>
              ))}
              {(contact.tags?.length || 0) > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{(contact.tags?.length || 0) - 2}
                </Badge>
              )}
            </div>
            <div className="w-32 text-sm text-muted-foreground">
              {formatDistanceToNow(new Date(contact.created_at), { addSuffix: true })}
            </div>
            <div className="w-20 flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onStartConversation(contact)}>
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Message
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(contact)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onDelete(contact.id)} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
