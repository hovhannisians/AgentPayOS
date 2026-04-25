export function Developer() {
  return (
    <section id="developers" className="relative py-28 lg:py-36 border-t border-border">
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none mask-fade-b" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: copy */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
              <span className="block w-6 h-px bg-lightning" />
              {`// dx`}
            </span>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[64px] leading-[1.0] tracking-tight font-medium text-balance">
              Built for <br />
              <span className="text-lightning">builders</span>.
            </h2>
            <p className="mt-6 text-sm text-muted-foreground leading-relaxed max-w-md">
              The MVP is a Next.js App Router app with Supabase auth, a protected
              dashboard, MDK L402 payment routes, preview-mode local payments,
              and hashed dashboard API keys.
            </p>

            <ul className="mt-10 space-y-3 text-sm">
              {[
                ["Next.js App Router", "/api/research, /api/dashboard/run, /api/mdk"],
                ["Supabase dashboard", "auth, run history, API key records"],
                ["MDK L402", "invoice challenge, macaroon proof, deferred settlement"],
                ["Preview fallback", "local demo path when signet routing fails"],
              ].map(([t, d]) => (
                <li key={t} className="flex items-start gap-3 group">
                  <span className="mt-1 inline-block w-2 h-2 bg-lightning shrink-0" />
                  <div>
                    <div className="text-foreground font-medium">{t}</div>
                    <div className="text-xs text-muted-foreground">{d}</div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-center gap-3">
              <a
                href="/docs"
                className="inline-flex items-center gap-2 text-xs px-4 h-10 bg-foreground text-background hover:bg-lightning transition-colors"
              >
                <span>read the docs</span>
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#"
                className="inline-flex items-center gap-2 text-xs px-4 h-10 border border-border hover:border-foreground/40 transition-colors"
              >
                <GithubIcon />
                <span>github</span>
              </a>
            </div>
          </div>

          {/* Right: code */}
          <div className="lg:col-span-7 space-y-6">
            <CodeBlock
              file="app/api/research/route.ts"
              lang="typescript"
              lines={[
                { n: 1, t: 'import { withDeferredSettlement } from "@moneydevkit/nextjs/server"' },
                { n: 2, t: "" },
                { n: 3, t: "export const POST = withDeferredSettlement(", muted: false },
                { n: 4, t: "  { amount: 25, currency: 'SAT' },", highlight: true },
                { n: 5, t: "  async (request, settle) => {", muted: false },
                { n: 6, t: "    const result = buildResearchResult(request)", muted: false },
                { n: 7, t: "    await settle()", muted: false },
                { n: 8, t: "    return Response.json({ paid: true, result })", muted: false },
                { n: 9, t: "  },", muted: false },
                { n: 10, t: ")" },
              ]}
            />

            <CodeBlock
              file="lib/agent/research-agent.ts"
              lang="typescript"
              lines={[
                { n: 1, t: "const challenge = await fetch('/api/research')" },
                { n: 2, t: "" },
                { n: 3, t: "const { invoice, macaroon } = await challenge.json()" },
                { n: 4, t: "const payment = await payInvoiceOrPreview(invoice)", highlight: true },
                { n: 5, t: "return fetch('/api/research', {" },
                { n: 6, t: "  headers: { Authorization: `L402 ${macaroon}:${payment.preimage}` }" },
                { n: 7, t: "})" },
              ]}
            />

            <div className="grid sm:grid-cols-3 gap-px bg-border border border-border">
              <Metric label="dashboard" value="/dashboard" />
              <Metric label="paid route" value="/api/research" />
              <Metric label="storage" value="Supabase" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

type Line = {
  n: number
  t: string
  highlight?: boolean
  comment?: boolean
  muted?: boolean
}

function CodeBlock({
  file,
  lang,
  lines,
}: {
  file: string
  lang: string
  lines: Line[]
}) {
  return (
    <div className="border border-border bg-[#070707]">
      <div className="flex items-center justify-between border-b border-border px-3 h-9">
        <div className="flex items-center gap-3 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
          <div className="flex gap-1.5">
            <span className="block w-2 h-2 rounded-full bg-border" />
            <span className="block w-2 h-2 rounded-full bg-border" />
            <span className="block w-2 h-2 rounded-full bg-lightning/70" />
          </div>
          <span className="truncate">{file}</span>
        </div>
        <span className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{lang}</span>
      </div>
      <pre className="p-4 overflow-x-auto text-[12.5px] leading-6">
        <code>
          {lines.map((l) => (
            <div
              key={l.n}
              className={`flex gap-4 ${l.highlight ? "bg-lightning/[0.05] -mx-4 px-4" : ""}`}
            >
              <span className="text-muted-foreground/60 select-none w-5 text-right shrink-0">
                {l.n}
              </span>
              <span
                className={
                  l.comment
                    ? "text-muted-foreground italic"
                    : l.highlight
                    ? "text-lightning"
                    : "text-foreground"
                }
              >
                {l.t || "\u00A0"}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background p-5">
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-medium text-foreground">{value}</div>
    </div>
  )
}

function GithubIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  )
}
