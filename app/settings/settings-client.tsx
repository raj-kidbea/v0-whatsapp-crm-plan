"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Copy, Check, ExternalLink, AlertCircle } from "lucide-react"
import type { Organization, UserRole } from "@/lib/types"

interface SettingsClientProps {
  organization: Organization
  userRole: UserRole
}

export function SettingsClient({ organization, userRole }: SettingsClientProps) {
  const [copied, setCopied] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: organization.name,
    whatsapp_phone_number_id: organization.whatsapp_phone_number_id || "",
    whatsapp_business_account_id: organization.whatsapp_business_account_id || "",
    whatsapp_access_token: organization.whatsapp_access_token || "",
  })

  const isAdmin = userRole === "admin"
  const webhookUrl =
    typeof window !== "undefined" ? `${window.location.origin}/api/whatsapp/webhook` : "/api/whatsapp/webhook"

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSave = async () => {
    setIsSaving(true)
    // In production, this would call a server action to update the organization
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSaving(false)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your organization and WhatsApp API configuration</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp API</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
              <CardDescription>Manage your organization details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input
                  id="orgName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!isAdmin}
                />
              </div>
              <div className="grid gap-2">
                <Label>Organization ID</Label>
                <div className="flex items-center gap-2">
                  <Input value={organization.id} disabled className="font-mono text-sm" />
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(organization.id)}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              {isAdmin && (
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="whatsapp" className="space-y-4">
          {!isAdmin && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Only admins can modify WhatsApp API settings.</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>WhatsApp Business API</CardTitle>
              <CardDescription>
                Connect your WhatsApp Business account to send and receive messages.
                <a
                  href="https://developers.facebook.com/docs/whatsapp/cloud-api/get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 ml-1 text-emerald-600 hover:underline"
                >
                  Setup guide <ExternalLink className="h-3 w-3" />
                </a>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="phoneNumberId">Phone Number ID</Label>
                <Input
                  id="phoneNumberId"
                  value={formData.whatsapp_phone_number_id}
                  onChange={(e) => setFormData({ ...formData, whatsapp_phone_number_id: e.target.value })}
                  placeholder="Enter your WhatsApp Phone Number ID"
                  disabled={!isAdmin}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="businessAccountId">Business Account ID</Label>
                <Input
                  id="businessAccountId"
                  value={formData.whatsapp_business_account_id}
                  onChange={(e) => setFormData({ ...formData, whatsapp_business_account_id: e.target.value })}
                  placeholder="Enter your WhatsApp Business Account ID"
                  disabled={!isAdmin}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="accessToken">Access Token</Label>
                <Input
                  id="accessToken"
                  type="password"
                  value={formData.whatsapp_access_token}
                  onChange={(e) => setFormData({ ...formData, whatsapp_access_token: e.target.value })}
                  placeholder="Enter your permanent access token"
                  disabled={!isAdmin}
                />
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={organization.whatsapp_access_token ? "default" : "secondary"}>
                  {organization.whatsapp_access_token ? "Connected" : "Not Connected"}
                </Badge>
              </div>
              {isAdmin && (
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save API Configuration"}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>
                Configure these settings in your Meta Developer App to receive incoming messages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Callback URL</Label>
                <div className="flex items-center gap-2">
                  <Input value={webhookUrl} disabled className="font-mono text-sm" />
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(webhookUrl)}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Use this URL as the webhook callback URL in Meta Developer
                </p>
              </div>
              <div className="grid gap-2">
                <Label>Verify Token</Label>
                <div className="flex items-center gap-2">
                  <Input value={organization.webhook_verify_token} disabled className="font-mono text-sm" />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyToClipboard(organization.webhook_verify_token)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Use this token to verify your webhook in Meta Developer</p>
              </div>

              <Alert className="bg-muted border-muted">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Required webhook fields:</strong> messages, message_status
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
