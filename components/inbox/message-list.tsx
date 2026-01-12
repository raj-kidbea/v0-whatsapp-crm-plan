"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { Check, CheckCheck, Clock } from "lucide-react"
import { format } from "date-fns"
import type { Message } from "@/lib/types"

interface MessageListProps {
  messages: Message[]
}

const statusIcons = {
  pending: Clock,
  sent: Check,
  delivered: CheckCheck,
  read: CheckCheck,
  failed: Clock,
}

export function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
      {messages.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          <p>No messages in this conversation</p>
        </div>
      ) : (
        messages.map((message) => {
          const isOutbound = message.direction === "outbound"
          const StatusIcon = statusIcons[message.status]

          return (
            <div key={message.id} className={cn("flex", isOutbound ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[70%] rounded-2xl px-4 py-2",
                  isOutbound ? "bg-emerald-600 text-white rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm",
                )}
              >
                {message.message_type === "text" && <p className="text-sm whitespace-pre-wrap">{message.content}</p>}
                {message.message_type === "image" && message.media_url && (
                  <img
                    src={message.media_url || "/placeholder.svg"}
                    alt="Image message"
                    className="max-w-full rounded-lg"
                  />
                )}
                {message.message_type === "template" && (
                  <div className="text-sm">
                    <p className="font-medium">[Template: {message.template_name}]</p>
                    {message.content && <p>{message.content}</p>}
                  </div>
                )}
                <div
                  className={cn(
                    "flex items-center justify-end gap-1 mt-1",
                    isOutbound ? "text-emerald-100" : "text-muted-foreground",
                  )}
                >
                  <span className="text-[10px]">{format(new Date(message.created_at), "HH:mm")}</span>
                  {isOutbound && (
                    <StatusIcon
                      className={cn(
                        "h-3 w-3",
                        message.status === "read" && "text-blue-300",
                        message.status === "failed" && "text-red-300",
                      )}
                    />
                  )}
                </div>
              </div>
            </div>
          )
        })
      )}
      <div ref={bottomRef} />
    </div>
  )
}
