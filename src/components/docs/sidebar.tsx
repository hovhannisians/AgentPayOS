"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { docsNav } from "@/lib/docs-nav"

export function DocsSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:block w-[260px] shrink-0 border-r border-border h-[calc(100dvh-3.5rem)] sticky top-14 overflow-y-auto">
      <div className="px-6 py-8">
        {/* Version selector */}
        <div className="mb-8 flex items-center justify-between border border-border px-3 h-9 text-[11px]">
          <span className="text-muted-foreground">version</span>
          <span className="flex items-center gap-2">
            <span className="text-foreground">v0.4.2</span>
            <span className="text-lightning">▾</span>
          </span>
        </div>

        <nav className="space-y-8">
          {docsNav.map((section) => (
            <div key={section.title}>
              <div className="mb-3 text-[10px] tracking-[0.25em] uppercase text-lightning">
                {`// ${section.title}`}
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={[
                          "group relative flex items-center justify-between pl-3 pr-2 h-8 text-[12.5px] border-l transition-colors",
                          active
                            ? "border-lightning text-foreground bg-card"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
                        ].join(" ")}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={[
                              "text-[10px] transition-colors",
                              active ? "text-lightning" : "text-border group-hover:text-muted-foreground",
                            ].join(" ")}
                          >
                            {active ? "▸" : "·"}
                          </span>
                          <span className="truncate">{item.title}</span>
                        </span>
                        {item.badge && (
                          <span className="ml-2 text-[9px] tracking-widest uppercase border border-lightning/40 text-lightning px-1.5 py-0.5">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-10 pt-6 border-t border-border space-y-2 text-[11px]">
          <a
            href="#"
            className="flex items-center justify-between text-muted-foreground hover:text-foreground"
          >
            <span>github</span>
            <span>↗</span>
          </a>
          <a
            href="#"
            className="flex items-center justify-between text-muted-foreground hover:text-foreground"
          >
            <span>changelog</span>
            <span>↗</span>
          </a>
          <a
            href="#"
            className="flex items-center justify-between text-muted-foreground hover:text-foreground"
          >
            <span>discord</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </aside>
  )
}
