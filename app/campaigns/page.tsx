import { AppLayout } from "@/components/layout/app-layout"
import { CampaignsClient } from "./campaigns-client"
import { getCampaigns } from "@/lib/actions/campaigns"
import { getTemplates } from "@/lib/actions/templates"
import { getTags } from "@/lib/actions/contacts"

export default async function CampaignsPage() {
  const [campaigns, templates, tags] = await Promise.all([getCampaigns(), getTemplates(), getTags()])

  return (
    <AppLayout>
      <CampaignsClient initialCampaigns={campaigns} templates={templates} tags={tags} />
    </AppLayout>
  )
}
