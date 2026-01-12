"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Campaign } from "@/lib/types"

export async function getCampaigns() {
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

  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select(
      `
      *,
      template:templates(*)
    `,
    )
    .eq("organization_id", teamMember.organization_id)
    .order("created_at", { ascending: false })

  if (error) throw error

  return campaigns
}

export async function createCampaign(data: Partial<Campaign>) {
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

  // Count recipients based on target tags
  let recipientCount = 0
  if (data.target_tags && data.target_tags.length > 0) {
    const { count } = await supabase
      .from("contact_tags")
      .select("contact_id", { count: "exact", head: true })
      .in("tag_id", data.target_tags)
  } else {
    const { count } = await supabase
      .from("contacts")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", teamMember.organization_id)

    recipientCount = count || 0
  }

  const { error } = await supabase.from("campaigns").insert({
    organization_id: teamMember.organization_id,
    name: data.name,
    description: data.description,
    template_id: data.template_id,
    target_tags: data.target_tags || [],
    scheduled_at: data.scheduled_at,
    total_recipients: recipientCount,
    status: data.scheduled_at ? "scheduled" : "draft",
    created_by: teamMember.id,
  })

  if (error) throw error

  revalidatePath("/campaigns")
}

export async function updateCampaign(id: string, data: Partial<Campaign>) {
  const supabase = await createClient()

  const { error } = await supabase
    .from("campaigns")
    .update({
      name: data.name,
      description: data.description,
      template_id: data.template_id,
      target_tags: data.target_tags,
      scheduled_at: data.scheduled_at,
    })
    .eq("id", id)

  if (error) throw error

  revalidatePath("/campaigns")
}

export async function deleteCampaign(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("campaigns").delete().eq("id", id)

  if (error) throw error

  revalidatePath("/campaigns")
}

export async function startCampaign(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from("campaigns")
    .update({
      status: "sending",
      started_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) throw error

  // In production, this would trigger the actual message sending process
  // via a background job or webhook

  revalidatePath("/campaigns")
}

export async function pauseCampaign(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("campaigns").update({ status: "draft" }).eq("id", id)

  if (error) throw error

  revalidatePath("/campaigns")
}
