"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ContactList } from "@/components/contacts/contact-list"
import { ContactDialog } from "@/components/contacts/contact-dialog"
import { TagManager } from "@/components/contacts/tag-manager"
import { Plus, Search, Trash2, Upload, Download } from "lucide-react"
import type { Contact, Tag } from "@/lib/types"
import {
  createContact,
  updateContact,
  deleteContact,
  deleteContacts,
  createTag,
  deleteTag,
} from "@/lib/actions/contacts"
import { useRouter } from "next/navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ContactsClientProps {
  initialContacts: (Contact & { tags?: Tag[] })[]
  initialTags: Tag[]
}

export function ContactsClient({ initialContacts, initialTags }: ContactsClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [contactToDelete, setContactToDelete] = useState<string | null>(null)

  const filteredContacts = useMemo(() => {
    if (!search) return initialContacts
    const searchLower = search.toLowerCase()
    return initialContacts.filter(
      (c) =>
        c.name?.toLowerCase().includes(searchLower) ||
        c.phone_number.includes(search) ||
        c.email?.toLowerCase().includes(searchLower),
    )
  }, [initialContacts, search])

  const handleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const handleSelectAll = () => {
    if (selectedIds.length === filteredContacts.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredContacts.map((c) => c.id))
    }
  }

  const handleSave = async (data: Partial<Contact>) => {
    if (editingContact) {
      await updateContact(editingContact.id, data)
    } else {
      await createContact(data)
    }
    setEditingContact(null)
    router.refresh()
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setContactToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (contactToDelete) {
      await deleteContact(contactToDelete)
    }
    setDeleteDialogOpen(false)
    setContactToDelete(null)
    router.refresh()
  }

  const handleBulkDelete = async () => {
    await deleteContacts(selectedIds)
    setSelectedIds([])
    router.refresh()
  }

  const handleStartConversation = (contact: Contact) => {
    router.push(`/inbox?contact=${contact.id}`)
  }

  const handleCreateTag = async (name: string, color: string) => {
    await createTag(name, color)
    router.refresh()
  }

  const handleDeleteTag = async (id: string) => {
    await deleteTag(id)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Contacts</h1>
          <p className="text-muted-foreground">Manage your contacts and customer information</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Upload className="h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button
            className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            onClick={() => {
              setEditingContact(null)
              setDialogOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </Button>
        </div>
      </div>

      {/* Tags */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-muted-foreground">Tags:</span>
        <TagManager tags={initialTags} onCreateTag={handleCreateTag} onDeleteTag={handleDeleteTag} />
      </div>

      {/* Search and bulk actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
            <Button variant="destructive" size="sm" className="gap-2" onClick={handleBulkDelete}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Contact list */}
      <ContactList
        contacts={filteredContacts}
        selectedIds={selectedIds}
        onSelect={handleSelect}
        onSelectAll={handleSelectAll}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStartConversation={handleStartConversation}
      />

      {/* Pagination info */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredContacts.length} of {initialContacts.length} contacts
      </div>

      {/* Add/Edit dialog */}
      <ContactDialog open={dialogOpen} onOpenChange={setDialogOpen} contact={editingContact} onSave={handleSave} />

      {/* Delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this contact? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
