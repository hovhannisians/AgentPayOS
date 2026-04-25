export type DocItem = {
  title: string
  href: string
  badge?: string
}

export type DocSection = {
  title: string
  items: DocItem[]
}

export const docsNav: DocSection[] = [
  {
    title: "getting_started",
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Quickstart", href: "/docs/quickstart", badge: "60s" },
      { title: "Installation", href: "/docs/installation" },
    ],
  },
  {
    title: "concepts",
    items: [
      { title: "The L402 protocol", href: "/docs/concepts/l402" },
      { title: "Agent wallets", href: "/docs/concepts/wallets" },
      { title: "Dashboard app flow", href: "/docs/concepts/agents" },
    ],
  },
  {
    title: "sdk",
    items: [
      { title: "Server implementation", href: "/docs/sdk/server" },
      { title: "Dashboard client", href: "/docs/sdk/client" },
    ],
  },
  {
    title: "api_reference",
    items: [
      { title: "Paid research route", href: "/docs/api/with-l402" },
      { title: "Buyer wallet", href: "/docs/api/agent-wallet" },
    ],
  },
  {
    title: "tooling",
    items: [{ title: "Local commands", href: "/docs/cli" }],
  },
]

// Flat list for prev/next navigation
export const flatDocs: { title: string; href: string; section: string }[] = docsNav.flatMap((s) =>
  s.items.map((i) => ({ title: i.title, href: i.href, section: s.title })),
)

export function getAdjacentDocs(currentHref: string) {
  const idx = flatDocs.findIndex((d) => d.href === currentHref)
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? flatDocs[idx - 1] : null,
    next: idx < flatDocs.length - 1 ? flatDocs[idx + 1] : null,
  }
}
