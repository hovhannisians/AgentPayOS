"use client"

import { useState } from "react"
import { CodeBlock } from "./code-block"

type Tab = {
  label: string
  language: "ts" | "tsx" | "js" | "bash" | "json" | "http" | "text"
  filename?: string
  code: string
}

export function CodeTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0)
  const tab = tabs[active]
  return (
    <div className="not-prose my-6">
      <div className="flex items-end gap-px overflow-x-auto">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setActive(i)}
            className={[
              "shrink-0 h-9 px-4 border border-border text-[11px] tracking-widest uppercase transition-colors",
              i === active
                ? "bg-card border-b-card text-foreground border-t-lightning"
                : "bg-background text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {t.label}
          </button>
        ))}
        <div className="flex-1 border-b border-border h-9" />
      </div>
      <div className="-mt-px">
        <CodeBlock code={tab.code} language={tab.language} filename={tab.filename} />
      </div>
    </div>
  )
}
