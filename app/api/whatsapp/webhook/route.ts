import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// Webhook verification (GET request from Meta)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  // Verify the webhook
  if (mode === "subscribe") {
    const supabase = await createClient()

    // Find organization with matching verify token
    const { data: org } = await supabase.from("organizations").select("id").eq("webhook_verify_token", token).single()

    if (org) {
      return new NextResponse(challenge, { status: 200 })
    }
  }

  return new NextResponse("Forbidden", { status: 403 })
}

// Handle incoming messages (POST request from Meta)
export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Extract message data from webhook payload
    const entry = body.entry?.[0]
    const changes = entry?.changes?.[0]
    const value = changes?.value

    if (!value) {
      return NextResponse.json({ status: "ok" })
    }

    const supabase = await createClient()

    // Get the phone number ID to identify the organization
    const phoneNumberId = value.metadata?.phone_number_id

    // Find the organization
    const { data: org } = await supabase
      .from("organizations")
      .select("id")
      .eq("whatsapp_phone_number_id", phoneNumberId)
      .single()

    if (!org) {
      console.error("Organization not found for phone number ID:", phoneNumberId)
      return NextResponse.json({ status: "ok" })
    }

    // Process incoming messages
    if (value.messages) {
      for (const message of value.messages) {
        const senderPhone = message.from
        const whatsappId = senderPhone

        // Find or create contact
        let { data: contact } = await supabase
          .from("contacts")
          .select("id")
          .eq("organization_id", org.id)
          .eq("whatsapp_id", whatsappId)
          .single()

        if (!contact) {
          const { data: newContact } = await supabase
            .from("contacts")
            .insert({
              organization_id: org.id,
              whatsapp_id: whatsappId,
              phone_number: `+${senderPhone}`,
            })
            .select()
            .single()
          contact = newContact
        }

        // Find or create conversation
        let { data: conversation } = await supabase
          .from("conversations")
          .select("id")
          .eq("organization_id", org.id)
          .eq("contact_id", contact?.id)
          .single()

        if (!conversation) {
          const { data: newConversation } = await supabase
            .from("conversations")
            .insert({
              organization_id: org.id,
              contact_id: contact?.id,
              status: "open",
            })
            .select()
            .single()
          conversation = newConversation
        }

        // Determine message type and content
        let messageType = "text"
        let content: string | null = null
        let mediaUrl: string | null = null

        if (message.type === "text") {
          messageType = "text"
          content = message.text?.body
        } else if (message.type === "image") {
          messageType = "image"
          mediaUrl = message.image?.id // Will need to fetch actual URL
        } else if (message.type === "document") {
          messageType = "document"
          mediaUrl = message.document?.id
        } else if (message.type === "audio") {
          messageType = "audio"
          mediaUrl = message.audio?.id
        } else if (message.type === "video") {
          messageType = "video"
          mediaUrl = message.video?.id
        }

        // Insert the message
        await supabase.from("messages").insert({
          conversation_id: conversation?.id,
          whatsapp_message_id: message.id,
          direction: "inbound",
          message_type: messageType,
          content: content,
          media_url: mediaUrl,
          status: "delivered",
        })
      }
    }

    // Process message status updates
    if (value.statuses) {
      for (const status of value.statuses) {
        const updateData: Record<string, string> = {
          status: status.status,
        }

        if (status.status === "delivered") {
          updateData.delivered_at = new Date().toISOString()
        } else if (status.status === "read") {
          updateData.read_at = new Date().toISOString()
        }

        await supabase.from("messages").update(updateData).eq("whatsapp_message_id", status.id)
      }
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
