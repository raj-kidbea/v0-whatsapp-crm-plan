import type React from "react"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { createClient } from "@/lib/supabase/server"

export async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          user={{
            email: user?.email,
            full_name: user?.user_metadata?.full_name,
          }}
        />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
