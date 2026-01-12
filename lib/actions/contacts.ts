"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Contact } from "@/lib/types"

export async function getContacts() {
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

  const { data: contacts, error } = await supabase
    .from("contacts")
    .select(`
      *,
      contact_tags(
        tag:tags(*)
      )
    `)
    .eq("organization_id", teamMember.organization_id)
    .order("created_at", { ascending: false })

  if (error) throw error

  return contacts.map((c) => ({
    ...c,
    tags: c.contact_tags?.map((ct: { tag: unknown }) => ct.tag) || [],
  }))
}

export async function createContact(data: Partial<Contact>) {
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

  const { error } = await supabase.from("contacts").insert({
    organization_id: teamMember.organization_id,
    whatsapp_id: data.whatsapp_id,
    phone_number: data.phone_number,
    name: data.name,
    email: data.email,
    notes: data.notes,
    created_by: teamMember.id,
  })

  if (error) throw error

  revalidatePath("/contacts")
}

export async function updateContact(id: string, data: Partial<Contact>) {
  const supabase = await createClient()

  const { error } = await supabase
    .from("contacts")
    .update({
      name: data.name,
      phone_number: data.phone_number,
      email: data.email,
      notes: data.notes,
      whatsapp_id: data.whatsapp_id,
    })
    .eq("id", id)

  if (error) throw error

  revalidatePath("/contacts")
}

export async function deleteContact(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("contacts").delete().eq("id", id)

  if (error) throw error

  revalidatePath("/contacts")
}

export async function deleteContacts(ids: string[]) {
  const supabase = await createClient()

  const { error } = await supabase.from("contacts").delete().in("id", ids)

  if (error) throw error

  revalidatePath("/contacts")
}

export async function getTags() {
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

  const { data: tags, error } = await supabase
    .from("tags")
    .select("*")
    .eq("organization_id", teamMember.organization_id)
    .order("name")

  if (error) throw error

  return tags
}

export async function createTag(name: string, color: string) {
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

  const { error } = await supabase.from("tags").insert({
    organization_id: teamMember.organization_id,
    name,
    color,
  })

  if (error) throw error

  revalidatePath("/contacts")
}

export async function deleteTag(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("tags").delete().eq("id", id)

  if (error) throw error

  revalidatePath("/contacts")
}
