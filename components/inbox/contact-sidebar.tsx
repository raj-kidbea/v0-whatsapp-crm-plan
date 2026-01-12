import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Mail, Phone, Calendar, FileText } from "lucide-react"
import { format } from "date-fns"
import type { Contact, Tag } from "@/lib/types"

interface ContactSidebarProps {
  contact?: Contact & { tags?: Tag[] }
}

export function ContactSidebar({ contact }: ContactSidebarProps) {
  if (!contact) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>Select a conversation to view contact details</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4">
      {/* Contact info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl">
                {contact.name?.[0]?.toUpperCase() || contact.phone_number[0]}
              </AvatarFallback>
            </Avatar>
            <h3 className="mt-3 font-semibold text-foreground">{contact.name || "Unknown"}</h3>
            <div className="mt-4 w-full space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{contact.phone_number}</span>
              </div>
              {contact.email && (
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{contact.email}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Added {format(new Date(contact.created_at), "MMM d, yyyy")}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags */}
      {contact.tags && contact.tags.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {contact.tags.map((tag) => (
                <Badge key={tag.id} variant="secondary" style={{ backgroundColor: `${tag.color}20`, color: tag.color }}>
                  {tag.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {contact.notes && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{contact.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
