"use client"

import { useEffect, useState } from "react"

export type TocItem = { id: string; title: string; depth?: 2 | 3 }

export function Toc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: [0, 1] },
    )
    items.forEach((i) => {
      const el = document.getElementById(i.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [items])

  return (
    <div className="hidden xl:block w-[220px] shrink-0">
      <div className="sticky top-20">
        <div className="text-[10px] tracking-[0.25em] uppercase text-lightning mb-3">
          {"// on_this_page"}
        </div>
        <ul className="space-y-1.5 border-l border-border">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                className={[
                  "block pl-3 -ml-px border-l text-[11.5px] leading-tight py-1 transition-colors",
                  i.depth === 3 ? "pl-6" : "",
                  activeId === i.id
                    ? "border-lightning text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {i.title}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 border border-border p-3 text-[11px] space-y-2">
          <div className="text-[10px] tracking-widest uppercase text-lightning">
            {"// edit_this_page"}
          </div>
          <a href="#" className="block text-muted-foreground hover:text-foreground">
            edit on github ↗
          </a>
          <a href="#" className="block text-muted-foreground hover:text-foreground">
            report an issue ↗
          </a>
        </div>
      </div>
    </div>
  )
}
