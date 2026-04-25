"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

export function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors ${
        scrolled
          ? "bg-background/70 backdrop-blur-xl border-b border-border"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Logo />
          <span className="text-xs tracking-[0.2em] text-foreground">
            AGENTPAY<span className="text-lightning">.OS</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs text-muted-foreground">
          <a href="#app" className="hover:text-foreground transition-colors">
            ./app
          </a>
          <a href="#solution" className="hover:text-foreground transition-colors">
            ./solution
          </a>
          <a href="#how" className="hover:text-foreground transition-colors">
            ./how-it-works
          </a>
          <a href="#use-cases" className="hover:text-foreground transition-colors">
            ./use-cases
          </a>
          <a href="#developers" className="hover:text-foreground transition-colors">
            ./developers
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center text-xs text-muted-foreground hover:text-foreground px-3 h-8"
          >
            dashboard
          </Link>
          <a
            href="#app"
            className="inline-flex items-center gap-2 text-xs px-3 h-8 bg-foreground text-background hover:bg-lightning hover:text-background transition-colors"
          >
            <span>run_app</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </header>
  )
}

function Logo() {
  return (
    <div className="relative w-7 h-7 border border-lightning/60 flex items-center justify-center">
      <span className="text-lightning text-sm leading-none">⚡</span>
      <span className="absolute inset-0 border border-lightning/30 translate-x-[2px] translate-y-[2px] -z-10" />
    </div>
  )
}
