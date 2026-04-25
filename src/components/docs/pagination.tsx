import Link from "next/link"
import { getAdjacentDocs } from "@/lib/docs-nav"

export function DocPagination({ current }: { current: string }) {
  const { prev, next } = getAdjacentDocs(current)
  return (
    <div className="not-prose mt-16 grid grid-cols-1 sm:grid-cols-2 gap-3">
      {prev ? (
        <Link
          href={prev.href}
          className="group flex flex-col gap-1 border border-border p-4 hover:border-lightning transition-colors"
        >
          <span className="text-[10px] tracking-widest uppercase text-muted-foreground group-hover:text-lightning flex items-center gap-1">
            <span>←</span>
            <span>previous</span>
          </span>
          <span className="text-sm text-foreground">{prev.title}</span>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={next.href}
          className="group flex flex-col gap-1 sm:items-end sm:text-right border border-border p-4 hover:border-lightning transition-colors"
        >
          <span className="text-[10px] tracking-widest uppercase text-muted-foreground group-hover:text-lightning flex items-center gap-1">
            <span>next</span>
            <span>→</span>
          </span>
          <span className="text-sm text-foreground">{next.title}</span>
        </Link>
      ) : (
        <div />
      )}
    </div>
  )
}
