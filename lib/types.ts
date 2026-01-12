// Database types for WhatsApp CRM

export type UserRole = "admin" | "manager" | "agent" | "viewer"
export type ConversationStatus = "open" | "pending" | "resolved" | "archived"
export type Priority = "low" | "medium" | "high" | "urgent"
export type MessageDirection = "inbound" | "outbound"
export type MessageType = "text" | "image" | "video" | "audio" | "document" | "location" | "template" | "interactive"
export type MessageStatus = "pending" | "sent" | "delivered" | "read" | "failed"
export type TemplateCategory = "marketing" | "utility" | "authentication" | "quick_reply"
export type CampaignStatus = "draft" | "scheduled" | "sending" | "completed" | "cancelled"
export type RecipientStatus = "pending" | "sent" | "delivered" | "read" | "replied" | "failed"

export interface Organization {
  id: string
  name: string
  whatsapp_phone_number_id?: string
  whatsapp_business_account_id?: string
  whatsapp_access_token?: string
  webhook_verify_token: string
  created_at: string
  updated_at: string
}

export interface TeamMember {
  id: string
  user_id: string
  organization_id: string
  role: UserRole
  full_name?: string
  avatar_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Department {
  id: string
  organization_id: string
  name: string
  description?: string
  created_at: string
}

export interface Tag {
  id: string
  organization_id: string
  name: string
  color: string
  created_at: string
}

export interface Contact {
  id: string
  organization_id: string
  whatsapp_id: string
  phone_number: string
  name?: string
  email?: string
  avatar_url?: string
  notes?: string
  custom_fields: Record<string, unknown>
  created_by?: string
  created_at: string
  updated_at: string
  tags?: Tag[]
}

export interface Conversation {
  id: string
  organization_id: string
  contact_id: string
  assigned_to?: string
  status: ConversationStatus
  priority: Priority
  last_message_at?: string
  last_message_preview?: string
  unread_count: number
  created_at: string
  updated_at: string
  contact?: Contact
  assigned_agent?: TeamMember
}

export interface Message {
  id: string
  conversation_id: string
  whatsapp_message_id?: string
  direction: MessageDirection
  message_type: MessageType
  content?: string
  media_url?: string
  media_mime_type?: string
  template_name?: string
  template_params?: Record<string, unknown>
  status: MessageStatus
  error_message?: string
  sent_by?: string
  created_at: string
  delivered_at?: string
  read_at?: string
  sender?: TeamMember
}

export interface Template {
  id: string
  organization_id: string
  name: string
  category: TemplateCategory
  content: string
  variables: string[]
  is_approved: boolean
  whatsapp_template_id?: string
  usage_count: number
  created_by?: string
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  organization_id: string
  name: string
  description?: string
  template_id?: string
  status: CampaignStatus
  scheduled_at?: string
  started_at?: string
  completed_at?: string
  target_tags: string[]
  total_recipients: number
  sent_count: number
  delivered_count: number
  read_count: number
  replied_count: number
  failed_count: number
  created_by?: string
  created_at: string
  updated_at: string
  template?: Template
}

export interface CampaignRecipient {
  id: string
  campaign_id: string
  contact_id: string
  status: RecipientStatus
  whatsapp_message_id?: string
  error_message?: string
  sent_at?: string
  delivered_at?: string
  read_at?: string
  replied_at?: string
  contact?: Contact
}

// Dashboard metrics
export interface DashboardMetrics {
  total_contacts: number
  total_conversations: number
  open_conversations: number
  messages_today: number
  messages_this_week: number
  response_rate: number
  avg_response_time: number
}
