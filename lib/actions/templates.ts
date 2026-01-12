"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Template } from "@/lib/types"

export async function getTemplates() {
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

  const { data: templates, error } = await supabase
    .from("templates")
    .select("*")
    .eq("organization_id", teamMember.organization_id)
    .order("created_at", { ascending: false })

  if (error) throw error

  return templates
}

export async function createTemplate(data: Partial<Template>) {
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

  // Extract variables from content
  const variables = data.content?.match(/\{\{(\w+)\}\}/g)?.map((v) => v.replace(/[{}]/g, "")) || []

  const { error } = await supabase.from("templates").insert({
    organization_id: teamMember.organization_id,
    name: data.name,
    category: data.category,
    content: data.content,
    variables: variables,
    created_by: teamMember.id,
  })

  if (error) throw error

  revalidatePath("/templates")
}

export async function updateTemplate(id: string, data: Partial<Template>) {
  const supabase = await createClient()

  // Extract variables from content
  const variables = data.content?.match(/\{\{(\w+)\}\}/g)?.map((v) => v.replace(/[{}]/g, "")) || []

  const { error } = await supabase
    .from("templates")
    .update({
      name: data.name,
      category: data.category,
      content: data.content,
      variables: variables,
    })
    .eq("id", id)

  if (error) throw error

  revalidatePath("/templates")
}

export async function deleteTemplate(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("templates").delete().eq("id", id)

  if (error) throw error

  revalidatePath("/templates")
}
