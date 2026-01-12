import { AppLayout } from "@/components/layout/app-layout"
import { TemplatesClient } from "./templates-client"
import { getTemplates } from "@/lib/actions/templates"

export default async function TemplatesPage() {
  const templates = await getTemplates()

  return (
    <AppLayout>
      <TemplatesClient initialTemplates={templates} />
    </AppLayout>
  )
}
