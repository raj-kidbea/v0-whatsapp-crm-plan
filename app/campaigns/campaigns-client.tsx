"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CampaignCard } from "@/components/campaigns/campaign-card"
import { CampaignDialog } from "@/components/campaigns/campaign-dialog"
import { Plus, Search } from "lucide-react"
import type { Campaign, Template, Tag } from "@/lib/types"
import { createCampaign, updateCampaign, deleteCampaign, startCampaign, pauseCampaign } from "@/lib/actions/campaigns"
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

interface CampaignWithTemplate extends Campaign {
  template?: Template
}

interface CampaignsClientProps {
  initialCampaigns: CampaignWithTemplate[]
  templates: Template[]
  tags: Tag[]
}

export function CampaignsClient({ initialCampaigns, templates, tags }: CampaignsClientProps) {
  const router = useRouter()
  const [status, setStatus] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [campaignToDelete, setCampaignToDelete] = useState<string | null>(null)

  const filteredCampaigns = useMemo(() => {
    return initialCampaigns.filter((c) => {
      if (status !== "all" && c.status !== status) return false
      if (search) {
        const searchLower = search.toLowerCase()
        return c.name.toLowerCase().includes(searchLower) || c.description?.toLowerCase().includes(searchLower)
      }
      return true
    })
  }, [initialCampaigns, status, search])

  const handleSave = async (data: Partial<Campaign>) => {
    if (editingCampaign) {
      await updateCampaign(editingCampaign.id, data)
    } else {
      await createCampaign(data)
    }
    setEditingCampaign(null)
    router.refresh()
  }

  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setCampaignToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (campaignToDelete) {
      await deleteCampaign(campaignToDelete)
    }
    setDeleteDialogOpen(false)
    setCampaignToDelete(null)
    router.refresh()
  }

  const handleDuplicate = async (campaign: Campaign) => {
    await createCampaign({
      name: `${campaign.name} (Copy)`,
      description: campaign.description,
      template_id: campaign.template_id,
      target_tags: campaign.target_tags,
    })
    router.refresh()
  }

  const handleStart = async (id: string) => {
    await startCampaign(id)
    router.refresh()
  }

  const handlePause = async (id: string) => {
    await pauseCampaign(id)
    router.refresh()
  }

  const handleViewStats = (campaign: Campaign) => {
    router.push(`/analytics?campaign=${campaign.id}`)
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialCampaigns.length }
    initialCampaigns.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1
    })
    return counts
  }, [initialCampaigns])

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Campaigns</h1>
          <p className="text-muted-foreground">Create and manage broadcast campaigns</p>
        </div>
        <Button
          className="gap-2 bg-emerald-600 hover:bg-emerald-700"
          onClick={() => {
            setEditingCampaign(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Create Campaign
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        <Tabs value={status} onValueChange={setStatus}>
          <TabsList>
            <TabsTrigger value="all">All ({statusCounts.all || 0})</TabsTrigger>
            <TabsTrigger value="draft">Drafts ({statusCounts.draft || 0})</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled ({statusCounts.scheduled || 0})</TabsTrigger>
            <TabsTrigger value="sending">Sending ({statusCounts.sending || 0})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({statusCounts.completed || 0})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Campaigns grid */}
      {filteredCampaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border rounded-lg">
          <p className="text-lg font-medium">No campaigns found</p>
          <p className="text-sm">Create your first campaign to start broadcasting</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onViewStats={handleViewStats}
              onStart={handleStart}
              onPause={handlePause}
            />
          ))}
        </div>
      )}

      {/* Campaign dialog */}
      <CampaignDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        campaign={editingCampaign}
        templates={templates}
        tags={tags}
        onSave={handleSave}
      />

      {/* Delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this campaign? This action cannot be undone.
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
