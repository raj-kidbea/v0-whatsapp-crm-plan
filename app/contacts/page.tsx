import { AppLayout } from "@/components/layout/app-layout"
import { ContactsClient } from "./contacts-client"
import { getContacts, getTags } from "@/lib/actions/contacts"

export default async function ContactsPage() {
  const [contacts, tags] = await Promise.all([getContacts(), getTags()])

  return (
    <AppLayout>
      <ContactsClient initialContacts={contacts} initialTags={tags} />
    </AppLayout>
  )
}
