import type { ReactNode } from "react"
import Link from "next/link"
import { Toc, type TocItem } from "./toc"
import { DocPagination } from "./pagination"

export function PageShell({
  section,
  title,
  description,
  toc,
  pathname,
  children,
}: {
  section: string
  title: string
  description?: string
  toc: TocItem[]
  pathname: string
  children: ReactNode
}) {
  return (
    <div className="flex gap-12 px-6 lg:px-12 py-10 lg:py-14">
      <article className="flex-1 min-w-0 max-w-[760px] mx-auto xl:mx-0">
        {/* Breadcrumb */}
        <nav className="not-prose mb-6 flex items-center gap-2 text-[11px] text-muted-foreground tracking-wider">
          <Link href="/docs" className="hover:text-foreground">docs</Link>
          <span className="text-border">/</span>
          <span className="text-lightning lowercase">{section.replace(/_/g, " ")}</span>
        </nav>

        {/* Title */}
        <header className="not-prose mb-10">
          <h1 className="text-3xl sm:text-4xl tracking-tight text-foreground text-balance">
            {title}
          </h1>
          {description && (
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground text-pretty">
              {description}
            </p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-widest uppercase text-muted-foreground">
              <span className="block w-1.5 h-1.5 bg-lightning pulse-dot" />
              <span>last_updated · 2026-04-22</span>
            </span>
            <span className="text-border">·</span>
            <span className="text-[10px] tracking-widest uppercase text-muted-foreground">
              v0.4.2
            </span>
          </div>
          <div className="mt-6 h-px bg-border" />
        </header>

        <DocsProse>{children}</DocsProse>
        <DocPagination current={pathname} />
      </article>

      <Toc items={toc} />
    </div>
  )
}

/**
 * Custom prose styling for docs content.
 * Tailored to mono/dark aesthetic.
 */
export function DocsProse({ children }: { children: ReactNode }) {
  return (
    <div
      className={[
        // base text
        "text-[14px] leading-7 text-muted-foreground",
        // paragraph & spacing
        "[&_p]:my-5 [&_p]:text-muted-foreground",
        // headings
        "[&_h2]:scroll-mt-24 [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:text-xl [&_h2]:tracking-tight [&_h2]:text-foreground [&_h2]:flex [&_h2]:items-center [&_h2]:gap-3",
        "[&_h2:before]:content-['##'] [&_h2:before]:text-lightning [&_h2:before]:text-sm",
        "[&_h3]:scroll-mt-24 [&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:text-base [&_h3]:tracking-tight [&_h3]:text-foreground [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2",
        "[&_h3:before]:content-['###'] [&_h3:before]:text-lightning [&_h3:before]:text-xs",
        // links
        "[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-lightning/40 hover:[&_a]:decoration-lightning",
        // strong
        "[&_strong]:text-foreground [&_strong]:font-medium",
        // inline code
        "[&_code]:text-foreground [&_code]:bg-card [&_code]:border [&_code]:border-border [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[12.5px]",
        // lists
        "[&_ul]:my-5 [&_ul]:space-y-2 [&_ul]:pl-0",
        "[&_ul>li]:relative [&_ul>li]:pl-6",
        "[&_ul>li:before]:content-['→'] [&_ul>li:before]:absolute [&_ul>li:before]:left-0 [&_ul>li:before]:top-0 [&_ul>li:before]:text-lightning",
        "[&_ol]:my-5 [&_ol]:space-y-2 [&_ol]:pl-6 [&_ol]:list-decimal",
        "[&_ol>li]:pl-1 [&_ol>li]:marker:text-lightning",
        // hr
        "[&_hr]:my-12 [&_hr]:border-border",
        // tables
        "[&_table]:w-full [&_table]:my-6 [&_table]:border [&_table]:border-border [&_table]:text-[12.5px]",
        "[&_th]:text-left [&_th]:font-normal [&_th]:text-[10px] [&_th]:tracking-widest [&_th]:uppercase [&_th]:text-lightning [&_th]:p-3 [&_th]:border-b [&_th]:border-border",
        "[&_td]:p-3 [&_td]:border-t [&_td]:border-border [&_td]:align-top",
        "[&_tr:hover_td]:bg-card",
        // blockquote
        "[&_blockquote]:my-5 [&_blockquote]:border-l-2 [&_blockquote]:border-lightning [&_blockquote]:pl-4 [&_blockquote]:text-foreground/90 [&_blockquote]:italic",
      ].join(" ")}
    >
      {children}
    </div>
  )
}

/* Heading helpers that produce anchors */
export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="group">
      <span>{children}</span>
      <a
        href={`#${id}`}
        aria-label="Anchor"
        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-lightning text-sm no-underline"
      >
        #
      </a>
    </h2>
  )
}

export function H3({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="group">
      <span>{children}</span>
      <a
        href={`#${id}`}
        aria-label="Anchor"
        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-lightning text-xs no-underline"
      >
        #
      </a>
    </h3>
  )
}
