"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Plus, X } from "lucide-react"
import type { Tag } from "@/lib/types"

const TAG_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
]

interface TagManagerProps {
  tags: Tag[]
  onCreateTag: (name: string, color: string) => Promise<void>
  onDeleteTag: (id: string) => Promise<void>
}

export function TagManager({ tags, onCreateTag, onDeleteTag }: TagManagerProps) {
  const [newTagName, setNewTagName] = useState("")
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0])
  const [isOpen, setIsOpen] = useState(false)

  const handleCreate = async () => {
    if (newTagName.trim()) {
      await onCreateTag(newTagName.trim(), selectedColor)
      setNewTagName("")
      setIsOpen(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <Badge
          key={tag.id}
          variant="secondary"
          className="flex items-center gap-1 pr-1"
          style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
        >
          {tag.name}
          <button
            onClick={() => onDeleteTag(tag.id)}
            className="ml-1 rounded-full p-0.5 hover:bg-black/10"
            aria-label={`Remove ${tag.name} tag`}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-7 gap-1 bg-transparent">
            <Plus className="h-3 w-3" />
            Add Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="start">
          <div className="grid gap-3">
            <Input
              placeholder="Tag name"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <div className="flex flex-wrap gap-2">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  className={`h-6 w-6 rounded-full border-2 ${
                    selectedColor === color ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>
              Create Tag
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
