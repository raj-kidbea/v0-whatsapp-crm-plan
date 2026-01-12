import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

interface SendMessageRequest {
  conversation_id: string
  message_type: "text" | "template"
  content?: string
  template_name?: string
  template_params?: Record<string, string>
}

export async function POST(request: Request) {
  try {
    const body: SendMessageRequest = await request.json()
    const supabase = await createClient()

    // Get user and their organization
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: teamMember } = await supabase
      .from("team_members")
      .select("id, organization_id")
      .eq("user_id", user.id)
      .single()

    if (!teamMember) {
      return NextResponse.json({ error: "Team member not found" }, { status: 404 })
    }

    // Get organization WhatsApp config
    const { data: org } = await supabase
      .from("organizations")
      .select("whatsapp_phone_number_id, whatsapp_access_token")
      .eq("id", teamMember.organization_id)
      .single()

    if (!org?.whatsapp_phone_number_id || !org?.whatsapp_access_token) {
      return NextResponse.json({ error: "WhatsApp not configured" }, { status: 400 })
    }

    // Get conversation and contact details
    const { data: conversation } = await supabase
      .from("conversations")
      .select(
        `
        id,
        contact:contacts(phone_number, whatsapp_id)
      `,
      )
      .eq("id", body.conversation_id)
      .single()

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

    const contact = conversation.contact as { phone_number: string; whatsapp_id: string }

    // Build WhatsApp API payload
    let messagePayload: Record<string, unknown>

    if (body.message_type === "template" && body.template_name) {
      messagePayload = {
        messaging_product: "whatsapp",
        to: contact.whatsapp_id,
        type: "template",
        template: {
          name: body.template_name,
          language: { code: "en" },
          components: body.template_params
            ? [
                {
                  type: "body",
                  parameters: Object.values(body.template_params).map((value) => ({
                    type: "text",
                    text: value,
                  })),
                },
              ]
            : [],
        },
      }
    } else {
      messagePayload = {
        messaging_product: "whatsapp",
        to: contact.whatsapp_id,
        type: "text",
        text: { body: body.content },
      }
    }

    // Send message via WhatsApp Cloud API
    const whatsappResponse = await fetch(`https://graph.facebook.com/v18.0/${org.whatsapp_phone_number_id}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${org.whatsapp_access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messagePayload),
    })

    const whatsappResult = await whatsappResponse.json()

    if (!whatsappResponse.ok) {
      console.error("WhatsApp API error:", whatsappResult)

      // Still save the message but mark as failed
      await supabase.from("messages").insert({
        conversation_id: body.conversation_id,
        direction: "outbound",
        message_type: body.message_type,
        content: body.content,
        template_name: body.template_name,
        status: "failed",
        error_message: whatsappResult.error?.message || "Failed to send",
        sent_by: teamMember.id,
      })

      return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
    }

    // Save the message with WhatsApp message ID
    const { data: message } = await supabase
      .from("messages")
      .insert({
        conversation_id: body.conversation_id,
        whatsapp_message_id: whatsappResult.messages?.[0]?.id,
        direction: "outbound",
        message_type: body.message_type,
        content: body.content,
        template_name: body.template_name,
        status: "sent",
        sent_by: teamMember.id,
      })
      .select()
      .single()

    return NextResponse.json({ success: true, message })
  } catch (error) {
    console.error("Send message error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
