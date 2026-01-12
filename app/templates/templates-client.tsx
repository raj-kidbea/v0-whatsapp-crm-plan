"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TemplateCard } from "@/components/templates/template-card"
import { TemplateDialog } from "@/components/templates/template-dialog"
import { Plus, Search } from "lucide-react"
import type { Template } from "@/lib/types"
import { createTemplate, updateTemplate, deleteTemplate } from "@/lib/actions/templates"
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

interface TemplatesClientProps {
  initialTemplates: Template[]
}

export function TemplatesClient({ initialTemplates }: TemplatesClientProps) {
  const router = useRouter()
  const [category, setCategory] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null)

  const filteredTemplates = useMemo(() => {
    return initialTemplates.filter((t) => {
      if (category !== "all" && t.category !== category) return false
      if (search) {
        const searchLower = search.toLowerCase()
        return t.name.toLowerCase().includes(searchLower) || t.content.toLowerCase().includes(searchLower)
      }
      return true
    })
  }, [initialTemplates, category, search])

  const handleSave = async (data: Partial<Template>) => {
    if (editingTemplate) {
      await updateTemplate(editingTemplate.id, data)
    } else {
      await createTemplate(data)
    }
    setEditingTemplate(null)
    router.refresh()
  }

  const handleEdit = (template: Template) => {
    setEditingTemplate(template)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setTemplateToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (templateToDelete) {
      await deleteTemplate(templateToDelete)
    }
    setDeleteDialogOpen(false)
    setTemplateToDelete(null)
    router.refresh()
  }

  const handleDuplicate = async (template: Template) => {
    await createTemplate({
      name: `${template.name} (Copy)`,
      category: template.category,
      content: template.content,
    })
    router.refresh()
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialTemplates.length }
    initialTemplates.forEach((t) => {
      counts[t.category] = (counts[t.category] || 0) + 1
    })
    return counts
  }, [initialTemplates])

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Message Templates</h1>
          <p className="text-muted-foreground">Create and manage your WhatsApp message templates</p>
        </div>
        <Button
          className="gap-2 bg-emerald-600 hover:bg-emerald-700"
          onClick={() => {
            setEditingTemplate(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Create Template
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList>
            <TabsTrigger value="all">All ({categoryCounts.all || 0})</TabsTrigger>
            <TabsTrigger value="quick_reply">Quick Reply ({categoryCounts.quick_reply || 0})</TabsTrigger>
            <TabsTrigger value="marketing">Marketing ({categoryCounts.marketing || 0})</TabsTrigger>
            <TabsTrigger value="utility">Utility ({categoryCounts.utility || 0})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Templates grid */}
      {filteredTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border rounded-lg">
          <p className="text-lg font-medium">No templates found</p>
          <p className="text-sm">Create your first template to get started</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}

      {/* Template dialog */}
      <TemplateDialog open={dialogOpen} onOpenChange={setDialogOpen} template={editingTemplate} onSave={handleSave} />

      {/* Delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this template? This action cannot be undone.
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
