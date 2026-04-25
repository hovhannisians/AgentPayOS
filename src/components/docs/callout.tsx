import type { ReactNode } from "react"

type Variant = "note" | "tip" | "warning" | "danger"

const styles: Record<Variant, { label: string; symbol: string; accent: string }> = {
  note: { label: "note", symbol: "i", accent: "text-foreground" },
  tip: { label: "tip", symbol: "✦", accent: "text-lightning" },
  warning: { label: "warning", symbol: "!", accent: "text-amber-300" },
  danger: { label: "danger", symbol: "×", accent: "text-destructive" },
}

export function Callout({
  variant = "note",
  title,
  children,
}: {
  variant?: Variant
  title?: string
  children: ReactNode
}) {
  const s = styles[variant]
  return (
    <div className="not-prose my-6 relative border border-border bg-card">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${variant === "tip" ? "bg-lightning" : variant === "warning" ? "bg-amber-300" : variant === "danger" ? "bg-destructive" : "bg-border"}`} />
      <div className="pl-5 pr-4 py-4">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase">
          <span className={`inline-flex w-4 h-4 items-center justify-center border ${variant === "tip" ? "border-lightning" : variant === "warning" ? "border-amber-300" : variant === "danger" ? "border-destructive" : "border-border"} ${s.accent}`}>
            {s.symbol}
          </span>
          <span className={s.accent}>{title ?? s.label}</span>
        </div>
        <div className="mt-2 text-[13px] leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_code]:text-foreground">
          {children}
        </div>
      </div>
    </div>
  )
}
