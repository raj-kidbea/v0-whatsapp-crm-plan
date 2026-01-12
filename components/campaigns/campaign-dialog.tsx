"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import type { Campaign, Template, Tag } from "@/lib/types"
import { cn } from "@/lib/utils"

interface CampaignDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaign?: Campaign | null
  templates: Template[]
  tags: Tag[]
  onSave: (data: Partial<Campaign>) => Promise<void>
}

export function CampaignDialog({ open, onOpenChange, campaign, templates, tags, onSave }: CampaignDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    template_id: "",
    target_tags: [] as string[],
    scheduled_at: undefined as Date | undefined,
  })

  useEffect(() => {
    if (campaign) {
      setFormData({
        name: campaign.name,
        description: campaign.description || "",
        template_id: campaign.template_id || "",
        target_tags: campaign.target_tags || [],
        scheduled_at: campaign.scheduled_at ? new Date(campaign.scheduled_at) : undefined,
      })
    } else {
      setFormData({
        name: "",
        description: "",
        template_id: "",
        target_tags: [],
        scheduled_at: undefined,
      })
    }
  }, [campaign, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await onSave({
        name: formData.name,
        description: formData.description,
        template_id: formData.template_id || undefined,
        target_tags: formData.target_tags,
        scheduled_at: formData.scheduled_at?.toISOString(),
      })
      onOpenChange(false)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleTag = (tagId: string) => {
    setFormData((prev) => ({
      ...prev,
      target_tags: prev.target_tags.includes(tagId)
        ? prev.target_tags.filter((t) => t !== tagId)
        : [...prev.target_tags, tagId],
    }))
  }

  const selectedTemplate = templates.find((t) => t.id === formData.template_id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{campaign ? "Edit Campaign" : "Create Campaign"}</DialogTitle>
          <DialogDescription>
            {campaign ? "Update your broadcast campaign" : "Create a new broadcast campaign to reach multiple contacts"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid gap-2">
              <Label htmlFor="name">Campaign Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Summer Sale Announcement"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the campaign..."
                rows={2}
              />
            </div>

            <div className="grid gap-2">
              <Label>Message Template</Label>
              <Select
                value={formData.template_id}
                onValueChange={(value) => setFormData({ ...formData, template_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  {templates
                    .filter((t) => t.category === "marketing")
                    .map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {selectedTemplate && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <p className="text-muted-foreground whitespace-pre-wrap">{selectedTemplate.content}</p>
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label>Target Audience (Select Tags)</Label>
              <div className="flex flex-wrap gap-2 p-3 border rounded-lg min-h-[60px]">
                {tags.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No tags available. Create tags in Contacts first.</p>
                ) : (
                  tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant={formData.target_tags.includes(tag.id) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer transition-colors",
                        formData.target_tags.includes(tag.id)
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "hover:bg-muted",
                      )}
                      onClick={() => toggleTag(tag.id)}
                    >
                      {tag.name}
                    </Badge>
                  ))
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {formData.target_tags.length === 0
                  ? "All contacts will receive this campaign"
                  : `Contacts with selected tags will receive this campaign`}
              </p>
            </div>

            <div className="grid gap-2">
              <Label>Schedule (optional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("justify-start text-left font-normal bg-transparent")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.scheduled_at ? format(formData.scheduled_at, "PPP 'at' HH:mm") : "Send immediately"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.scheduled_at}
                    onSelect={(date) => setFormData({ ...formData, scheduled_at: date })}
                    initialFocus
                  />
                  <div className="p-3 border-t">
                    <Input
                      type="time"
                      value={formData.scheduled_at ? format(formData.scheduled_at, "HH:mm") : ""}
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(":")
                        const newDate = formData.scheduled_at || new Date()
                        newDate.setHours(Number.parseInt(hours), Number.parseInt(minutes))
                        setFormData({ ...formData, scheduled_at: newDate })
                      }}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
              {isLoading ? "Saving..." : campaign ? "Save Changes" : "Create Campaign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
