"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ConversationList } from "@/components/inbox/conversation-list"
import { MessageList } from "@/components/inbox/message-list"
import { MessageInput } from "@/components/inbox/message-input"
import { ConversationHeader } from "@/components/inbox/conversation-header"
import { ContactSidebar } from "@/components/inbox/contact-sidebar"
import { Search, PanelRightClose, PanelRight } from "lucide-react"
import type { Conversation, Contact, TeamMember, Message, Template, Tag } from "@/lib/types"
import { getMessages, sendMessage, updateConversationStatus, markConversationAsRead } from "@/lib/actions/conversations"
import { useRouter } from "next/navigation"

interface ConversationWithDetails extends Conversation {
  contact?: Contact & { tags?: Tag[] }
  assigned_agent?: TeamMember
}

interface InboxClientProps {
  initialConversations: ConversationWithDetails[]
  templates: Template[]
}

export function InboxClient({ initialConversations, templates }: InboxClientProps) {
  const router = useRouter()
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithDetails | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [showSidebar, setShowSidebar] = useState(true)

  const filteredConversations = initialConversations.filter((c) => {
    if (search) {
      const searchLower = search.toLowerCase()
      const matchesSearch =
        c.contact?.name?.toLowerCase().includes(searchLower) || c.contact?.phone_number?.includes(search)
      if (!matchesSearch) return false
    }

    switch (filter) {
      case "unread":
        return c.unread_count > 0
      case "open":
        return c.status === "open"
      default:
        return true
    }
  })

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id)
      if (selectedConversation.unread_count > 0) {
        markConversationAsRead(selectedConversation.id)
      }
    }
  }, [selectedConversation])

  const loadMessages = async (conversationId: string) => {
    const data = await getMessages(conversationId)
    setMessages(data)
  }

  const handleSelectConversation = (conversation: ConversationWithDetails) => {
    setSelectedConversation(conversation)
  }

  const handleSendMessage = async (content: string, type: "text" | "template", templateId?: string) => {
    if (!selectedConversation) return
    await sendMessage(selectedConversation.id, content, type, templateId)
    await loadMessages(selectedConversation.id)
    router.refresh()
  }

  const handleStatusChange = async (status: string) => {
    if (!selectedConversation) return
    await updateConversationStatus(selectedConversation.id, status)
    router.refresh()
  }

  const handleAssign = () => {
    // TODO: Open assign dialog
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-0 -m-6">
      {/* Conversation list */}
      <div className="w-80 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={filter} onValueChange={setFilter} className="mt-3">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="open">Open</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex-1 overflow-y-auto">
          <ConversationList
            conversations={filteredConversations}
            selectedId={selectedConversation?.id}
            onSelect={handleSelectConversation}
          />
        </div>
      </div>

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        {selectedConversation ? (
          <>
            <ConversationHeader
              conversation={selectedConversation}
              onStatusChange={handleStatusChange}
              onAssign={handleAssign}
            />
            <MessageList messages={messages} />
            <MessageInput onSend={handleSendMessage} templates={templates} />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p className="text-lg font-medium">Select a conversation</p>
              <p className="text-sm">Choose a conversation from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {/* Contact sidebar */}
      {showSidebar && selectedConversation && (
        <div className="w-72 shrink-0 border-l border-border bg-card overflow-y-auto">
          <div className="flex items-center justify-between border-b border-border p-3">
            <span className="text-sm font-medium">Contact Info</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowSidebar(false)}>
              <PanelRightClose className="h-4 w-4" />
            </Button>
          </div>
          <ContactSidebar contact={selectedConversation.contact} />
        </div>
      )}

      {!showSidebar && selectedConversation && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-20 h-8 w-8"
          onClick={() => setShowSidebar(true)}
        >
          <PanelRight className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
