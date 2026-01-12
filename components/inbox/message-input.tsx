"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Send, Paperclip, FileText, Smile } from "lucide-react"
import type { Template } from "@/lib/types"

interface MessageInputProps {
  onSend: (content: string, type: "text" | "template", templateId?: string) => Promise<void>
  templates?: Template[]
  disabled?: boolean
}

export function MessageInput({ onSend, templates = [], disabled }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)

  const handleSend = async () => {
    if (!message.trim() || isSending) return
    setIsSending(true)
    try {
      await onSend(message.trim(), "text")
      setMessage("")
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTemplateSelect = async (template: Template) => {
    setIsSending(true)
    try {
      await onSend(template.content, "template", template.id)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="border-t border-border bg-card p-4">
      <div className="flex items-end gap-2">
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" disabled={disabled}>
            <Paperclip className="h-5 w-5" />
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" disabled={disabled}>
                <FileText className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="start">
              <div className="space-y-2">
                <p className="text-sm font-medium">Quick Templates</p>
                {templates.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No templates available</p>
                ) : (
                  templates.slice(0, 5).map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className="w-full text-left text-sm p-2 rounded hover:bg-muted transition-colors"
                    >
                      <p className="font-medium">{template.name}</p>
                      <p className="text-muted-foreground truncate">{template.content}</p>
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" disabled={disabled}>
            <Smile className="h-5 w-5" />
          </Button>
        </div>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="min-h-[44px] max-h-32 resize-none"
          disabled={disabled}
          rows={1}
        />
        <Button
          size="icon"
          className="h-11 w-11 bg-emerald-600 hover:bg-emerald-700 shrink-0"
          onClick={handleSend}
          disabled={!message.trim() || isSending || disabled}
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
