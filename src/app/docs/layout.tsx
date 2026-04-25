import type { ReactNode } from "react"
import { DocsHeader } from "@/components/docs/header"
import { DocsSidebar } from "@/components/docs/sidebar"

export const metadata = {
  title: "Docs — AgentPay OS",
  description: "Documentation for AgentPay OS — the Lightning payments layer for AI agents.",
}

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <DocsHeader />
      <div className="pt-14">
        <div className="mx-auto max-w-[1440px] flex">
          <DocsSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
