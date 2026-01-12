"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2, Play, Pause, BarChart3, Copy } from "lucide-react"
import type { Campaign, Template } from "@/lib/types"
import { format } from "date-fns"

interface CampaignWithTemplate extends Campaign {
  template?: Template
}

interface CampaignCardProps {
  campaign: CampaignWithTemplate
  onEdit: (campaign: Campaign) => void
  onDelete: (id: string) => void
  onDuplicate: (campaign: Campaign) => void
  onViewStats: (campaign: Campaign) => void
  onStart: (id: string) => void
  onPause: (id: string) => void
}

const statusConfig = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-700" },
  scheduled: { label: "Scheduled", color: "bg-blue-100 text-blue-700" },
  sending: { label: "Sending", color: "bg-yellow-100 text-yellow-700" },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-700" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700" },
}

export function CampaignCard({
  campaign,
  onEdit,
  onDelete,
  onDuplicate,
  onViewStats,
  onStart,
  onPause,
}: CampaignCardProps) {
  const status = statusConfig[campaign.status]
  const deliveryRate = campaign.total_recipients > 0 ? (campaign.delivered_count / campaign.total_recipients) * 100 : 0
  const readRate = campaign.delivered_count > 0 ? (campaign.read_count / campaign.delivered_count) * 100 : 0

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground">{campaign.name}</h3>
            <Badge variant="secondary" className={status.color}>
              {status.label}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {campaign.status === "draft" && (
                <DropdownMenuItem onClick={() => onStart(campaign.id)}>
                  <Play className="mr-2 h-4 w-4" />
                  Start Campaign
                </DropdownMenuItem>
              )}
              {campaign.status === "sending" && (
                <DropdownMenuItem onClick={() => onPause(campaign.id)}>
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onViewStats(campaign)}>
                <BarChart3 className="mr-2 h-4 w-4" />
                View Stats
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(campaign)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(campaign)}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(campaign.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {campaign.description && <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>}

        {campaign.template && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Template</p>
            <p className="text-sm">{campaign.template.name}</p>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-medium">
              {campaign.delivered_count}/{campaign.total_recipients}
            </span>
          </div>
          <Progress value={deliveryRate} className="h-2" />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-lg font-semibold text-foreground">{campaign.sent_count}</p>
            <p className="text-xs text-muted-foreground">Sent</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{campaign.read_count}</p>
            <p className="text-xs text-muted-foreground">Read</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{campaign.replied_count}</p>
            <p className="text-xs text-muted-foreground">Replied</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-3 border-t text-sm text-muted-foreground">
        <div className="flex items-center justify-between w-full">
          {campaign.scheduled_at ? (
            <span>Scheduled: {format(new Date(campaign.scheduled_at), "MMM d, HH:mm")}</span>
          ) : (
            <span>Created: {format(new Date(campaign.created_at), "MMM d, yyyy")}</span>
          )}
          <span>{readRate.toFixed(0)}% read rate</span>
        </div>
      </CardFooter>
    </Card>
  )
}
