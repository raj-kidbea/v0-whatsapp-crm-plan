"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getConversations(filter?: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: teamMember } = await supabase
    .from("team_members")
    .select("id, organization_id")
    .eq("user_id", user.id)
    .single()

  if (!teamMember) throw new Error("No organization found")

  let query = supabase
    .from("conversations")
    .select(
      `
      *,
      contact:contacts(*),
      assigned_agent:team_members(*)
    `,
    )
    .eq("organization_id", teamMember.organization_id)
    .order("last_message_at", { ascending: false, nullsFirst: false })

  if (filter === "unread") {
    query = query.gt("unread_count", 0)
  } else if (filter === "assigned") {
    query = query.eq("assigned_to", teamMember.id)
  } else if (filter === "open") {
    query = query.eq("status", "open")
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

export async function getMessages(conversationId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("messages")
    .select(
      `
      *,
      sender:team_members(*)
    `,
    )
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })

  if (error) throw error
  return data
}

export async function sendMessage(
  conversationId: string,
  content: string,
  type: "text" | "template" = "text",
  templateId?: string,
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: teamMember } = await supabase.from("team_members").select("id").eq("user_id", user.id).single()

  if (!teamMember) throw new Error("No team member found")

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      direction: "outbound",
      message_type: type,
      content: content,
      template_name: templateId ? undefined : null,
      status: "pending",
      sent_by: teamMember.id,
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath("/inbox")
  return data
}

export async function updateConversationStatus(conversationId: string, status: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("conversations").update({ status }).eq("id", conversationId)

  if (error) throw error

  revalidatePath("/inbox")
}

export async function markConversationAsRead(conversationId: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("conversations").update({ unread_count: 0 }).eq("id", conversationId)

  if (error) throw error

  revalidatePath("/inbox")
}

export async function createConversation(contactId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: teamMember } = await supabase
    .from("team_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .single()

  if (!teamMember) throw new Error("No organization found")

  // Check if conversation already exists
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("contact_id", contactId)
    .eq("organization_id", teamMember.organization_id)
    .single()

  if (existing) return existing

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      organization_id: teamMember.organization_id,
      contact_id: contactId,
      status: "open",
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath("/inbox")
  return data
}
