"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2, Copy, CheckCircle, Clock } from "lucide-react"
import type { Template } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"

interface TemplateCardProps {
  template: Template
  onEdit: (template: Template) => void
  onDelete: (id: string) => void
  onDuplicate: (template: Template) => void
}

const categoryColors = {
  marketing: "bg-purple-100 text-purple-700",
  utility: "bg-blue-100 text-blue-700",
  authentication: "bg-orange-100 text-orange-700",
  quick_reply: "bg-emerald-100 text-emerald-700",
}

const categoryLabels = {
  marketing: "Marketing",
  utility: "Utility",
  authentication: "Authentication",
  quick_reply: "Quick Reply",
}

export function TemplateCard({ template, onEdit, onDelete, onDuplicate }: TemplateCardProps) {
  // Extract variables from content
  const variables = template.content.match(/\{\{(\w+)\}\}/g) || []

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground">{template.name}</h3>
              {template.is_approved ? (
                <CheckCircle className="h-4 w-4 text-emerald-600" />
              ) : (
                <Clock className="h-4 w-4 text-yellow-600" />
              )}
            </div>
            <Badge variant="secondary" className={categoryColors[template.category]}>
              {categoryLabels[template.category]}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(template)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(template)}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(template.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="rounded-lg bg-muted p-3">
          <p className="text-sm text-foreground whitespace-pre-wrap line-clamp-4">{template.content}</p>
        </div>
        {variables.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {variables.map((v, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {v}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-3 border-t text-sm text-muted-foreground">
        <div className="flex items-center justify-between w-full">
          <span>Used {template.usage_count} times</span>
          <span>{formatDistanceToNow(new Date(template.created_at), { addSuffix: true })}</span>
        </div>
      </CardFooter>
    </Card>
  )
}
