export function Footer() {
  return (
    <footer className="relative border-t border-border">
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2">
              <div className="relative w-7 h-7 border border-lightning/60 flex items-center justify-center">
                <span className="text-lightning text-sm leading-none">⚡</span>
              </div>
              <span className="text-xs tracking-[0.2em]">
                AGENTPAY<span className="text-lightning">.OS</span>
              </span>
            </div>
            <p className="mt-4 text-xs text-muted-foreground max-w-xs leading-relaxed">
              The payments layer for the agent economy. Built on Lightning. Open source. Made for
              machines.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 border border-border px-2.5 py-1.5 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
              <span className="text-lightning">◆</span>
              built at lightning ⚡ hackathon &apos;26
            </div>
          </div>

          <FooterCol
            title="product"
            links={[
              ["Docs", "/docs"],
              ["API Reference", "/docs/api/with-l402"],
              ["Pricing", "#"],
              ["Status", "#"],
            ]}
          />
          <FooterCol
            title="resources"
            links={[
              ["GitHub", "#"],
              ["Examples", "#"],
              ["Changelog", "#"],
              ["Discord", "#"],
            ]}
          />
          <FooterCol
            title="company"
            links={[
              ["About", "#"],
              ["Twitter", "#"],
              ["Hackathon", "#"],
              ["Contact", "#"],
            ]}
          />
        </div>

        {/* Marquee strip */}
        <div className="mt-14 border-y border-border overflow-hidden">
          <div className="flex marquee whitespace-nowrap py-3 text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex shrink-0 items-center">
                {[
                  "agents pay agents",
                  "lightning native",
                  "L402 standard",
                  "self-custodial",
                  "zero-config",
                  "machine-speed money",
                  "open source",
                  "instant settlement",
                ].map((t) => (
                  <span key={t} className="flex items-center">
                    <span className="px-6">{t}</span>
                    <span className="text-lightning">⚡</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-muted-foreground">
          <div>© 2026 AgentPay OS · all rights reserved</div>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-foreground transition-colors">
              privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              terms
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              security
            </a>
            <span className="inline-flex items-center gap-1.5">
              <span className="block w-1.5 h-1.5 rounded-full bg-lightning pulse-dot" />
              <span>all systems operational</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({
  title,
  links,
}: {
  title: string
  links: [string, string][]
}) {
  return (
    <div className="lg:col-span-2">
      <div className="text-[10px] tracking-[0.25em] uppercase text-lightning">{`// ${title}`}</div>
      <ul className="mt-4 space-y-2 text-xs">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="text-muted-foreground hover:text-foreground transition-colors">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
