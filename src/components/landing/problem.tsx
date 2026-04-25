export function Problem() {
  const items = [
    {
      label: "01",
      title: "Agents can call APIs.",
      desc: "Models invoke tools, scrape sources, run shells.",
      ok: true,
    },
    {
      label: "02",
      title: "Agents can write code.",
      desc: "Pull requests, refactors, end-to-end app generation.",
      ok: true,
    },
    {
      label: "03",
      title: "Agents can automate workflows.",
      desc: "Multi-step plans across dozens of services.",
      ok: true,
    },
    {
      label: "04",
      title: "Agents cannot transact value.",
      desc: "Every payment rail was built for humans, not machines.",
      ok: false,
    },
  ]

  return (
    <section className="relative py-28 lg:py-36 border-t border-border">
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5">
            <Eyebrow>// the_gap</Eyebrow>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] leading-[1.02] tracking-tight font-medium text-balance">
              AI agents can do everything…{" "}
              <span className="text-muted-foreground">except pay.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm text-muted-foreground leading-relaxed">
              The smartest software ever built is locked behind credit-card forms, KYC walls, and
              human-in-the-loop checkout flows. We&apos;re asking machines to operate at machine speed
              while routing capital at human speed.
            </p>

            <div className="mt-10 inline-flex items-center gap-3 border border-border px-3 py-2 text-[11px] text-muted-foreground">
              <span className="block w-1.5 h-1.5 bg-destructive" />
              <span>
                error: <span className="text-foreground">no_payment_rail_for_agents</span>
              </span>
            </div>
          </div>

          <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-px bg-border border border-border">
            {items.map((it) => (
              <li
                key={it.label}
                className={`relative bg-background p-6 ${
                  it.ok ? "" : "bg-[radial-gradient(ellipse_at_top_right,_rgba(247,147,26,0.08),_transparent_60%)]"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  <span>{it.label}</span>
                  <span className={it.ok ? "text-foreground" : "text-lightning"}>
                    {it.ok ? "[ok]" : "[blocked]"}
                  </span>
                </div>
                <p
                  className={`mt-6 text-lg sm:text-xl font-medium leading-snug text-balance ${
                    it.ok ? "" : "text-foreground"
                  }`}
                >
                  {it.title}
                </p>
                <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{it.desc}</p>

                {!it.ok && (
                  <div className="mt-6 inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-lightning">
                    <span>← we fix this</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
      <span className="block w-6 h-px bg-lightning" />
      {children}
    </span>
  )
}
