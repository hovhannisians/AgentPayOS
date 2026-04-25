"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { docsNav } from "@/lib/docs-nav"
import { usePathname } from "next/navigation"

export function DocsHeader() {
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Cmd+K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((s) => !s)
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-14 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="flex items-center h-full px-4 lg:px-6 gap-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="relative w-7 h-7 border border-lightning/60 flex items-center justify-center">
            <span className="text-lightning text-sm leading-none">⚡</span>
          </div>
          <span className="text-xs tracking-[0.2em] hidden sm:inline">
            AGENTPAY<span className="text-lightning">.OS</span>
          </span>
        </Link>

        <span className="hidden sm:inline text-border">/</span>
        <Link href="/docs" className="text-xs tracking-widest text-muted-foreground hover:text-foreground hidden sm:inline">
          docs
        </Link>

        {/* Search trigger */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="ml-2 lg:ml-6 flex items-center justify-between flex-1 max-w-md h-9 border border-border bg-card hover:border-lightning/40 transition-colors px-3 text-[11px] text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <SearchIcon className="w-3.5 h-3.5" />
            <span>search docs<span className="hidden sm:inline">, examples, references...</span></span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 border border-border px-1.5 py-0.5 text-[10px] tracking-widest">
            <span>⌘</span>
            <span>K</span>
          </span>
        </button>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <a
            href="#"
            className="hidden md:inline-flex items-center text-[11px] text-muted-foreground hover:text-foreground px-3 h-8"
          >
            github ↗
          </a>
          <a
            href="/#cta"
            className="hidden sm:inline-flex items-center gap-2 text-[11px] px-3 h-8 bg-foreground text-background hover:bg-lightning transition-colors"
          >
            <span>get_started</span>
            <span aria-hidden>→</span>
          </a>
          <button
            onClick={() => setMobileOpen((s) => !s)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 border border-border text-foreground"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? "×" : "≡"}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="lg:hidden absolute top-14 inset-x-0 bg-background border-b border-border max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
          <nav className="px-4 py-6 space-y-6">
            {docsNav.map((section) => (
              <div key={section.title}>
                <div className="mb-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
                  {`// ${section.title}`}
                </div>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const active = pathname === item.href
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-center pl-3 h-9 text-xs border-l ${
                            active
                              ? "border-lightning text-foreground bg-card"
                              : "border-transparent text-muted-foreground"
                          }`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      )}

      {/* Search modal */}
      {open && <SearchModal onClose={() => setOpen(false)} />}
    </header>
  )
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("")
  const all = docsNav.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title })))
  const filtered = q
    ? all.filter(
        (i) =>
          i.title.toLowerCase().includes(q.toLowerCase()) ||
          i.section.toLowerCase().includes(q.toLowerCase()),
      )
    : all

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl border border-border bg-card" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-4 h-12">
          <SearchIcon className="w-4 h-4 text-lightning" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search the docs..."
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
          />
          <span className="text-[10px] tracking-widest text-muted-foreground border border-border px-1.5 py-0.5">
            ESC
          </span>
        </div>
        <div className="max-h-[50vh] overflow-y-auto">
          {filtered.length === 0 && (
            <div className="px-4 py-10 text-center text-xs text-muted-foreground">
              no results for &quot;{q}&quot;
            </div>
          )}
          <ul>
            {filtered.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="group flex items-center justify-between gap-3 px-4 h-11 border-b border-border hover:bg-popover transition-colors"
                >
                  <span className="flex items-center gap-3 truncate">
                    <span className="text-lightning text-[10px]">{`> `}</span>
                    <span className="text-[13px] text-foreground truncate">{item.title}</span>
                  </span>
                  <span className="text-[10px] tracking-widest uppercase text-muted-foreground">
                    {item.section}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="px-4 h-10 flex items-center justify-between border-t border-border text-[10px] text-muted-foreground tracking-widest uppercase">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span className="hidden sm:inline">esc to close</span>
        </div>
      </div>
    </div>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="square" />
    </svg>
  )
}
