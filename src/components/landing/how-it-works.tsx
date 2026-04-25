export function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Agent requests a service",
      desc: "A signed-in user starts a run from /dashboard, which calls /api/dashboard/run.",
      code: `POST /api/dashboard/run`,
      side: "left",
    },
    {
      n: "02",
      title: "Receives Lightning invoice",
      desc: "/api/research is wrapped with MDK's L402 payment gate and returns a 25-sat challenge.",
      code: `→ 402 { macaroon, invoice, paymentHash }`,
      side: "right",
    },
    {
      n: "03",
      title: "Pays instantly",
      desc: "The buyer wallet pays the invoice. For local demos, MDK preview mode marks the invoice paid when testnet routing fails.",
      code: `payInvoice() or payInvoicePreview()`,
      side: "left",
    },
    {
      n: "04",
      title: "Gets the result",
      desc: "The agent retries with L402 proof, receives the research payload, and stores events/results in Supabase.",
      code: `Authorization: L402 <macaroon>:<preimage>`,
      side: "right",
    },
  ]

  return (
    <section id="how" className="relative py-28 lg:py-36 border-t border-border">
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
            <span className="block w-6 h-px bg-lightning" />
            {`// flow`}
          </span>
          <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] leading-[1.02] tracking-tight font-medium text-balance">
            Four steps. One persisted app flow.
          </h2>
          <p className="mt-6 text-sm text-muted-foreground leading-relaxed">
            The current MVP combines Supabase auth, a protected dashboard, MDK
            L402 payment gating, a buyer wallet, and stored run history.
          </p>
        </div>

        {/* Steps diagram */}
        <div className="relative mt-20 max-w-4xl mx-auto">
          {/* Vertical rail */}
          <div
            className="absolute left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-border to-transparent"
            aria-hidden="true"
          />

          <ol className="space-y-14 lg:space-y-20">
            {steps.map((s, i) => {
              const isLeft = s.side === "left"
              return (
                <li key={s.n} className="relative grid grid-cols-9 gap-4 items-center">
                  {/* Left card */}
                  <div className={`col-span-9 lg:col-span-4 ${isLeft ? "lg:order-1" : "lg:order-3"}`}>
                    <StepCard step={s} align={isLeft ? "right" : "left"} />
                  </div>

                  {/* Center node */}
                  <div className="hidden lg:flex lg:order-2 col-span-1 justify-center">
                    <div className="relative">
                      <div className="w-10 h-10 border border-lightning bg-background flex items-center justify-center text-[10px] text-lightning tracking-wider">
                        {s.n}
                      </div>
                      <span className="absolute inset-0 border border-lightning/30 translate-x-[3px] translate-y-[3px] -z-10" />
                      {i < steps.length - 1 && (
                        <span
                          className="absolute left-1/2 top-full w-px h-14 lg:h-20 bg-lightning/20"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>

                  {/* Right rail (placeholder for alternating layout) */}
                  <div className={`hidden lg:block col-span-4 ${isLeft ? "lg:order-3" : "lg:order-1"}`} />
                </li>
              )
            })}
          </ol>
        </div>

        {/* Final result strip */}
        <div className="mt-20 max-w-4xl mx-auto border border-border bg-card/40">
          <div className="flex items-center justify-between border-b border-border px-4 h-9 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            <span>tx_complete</span>
            <span className="text-lightning">● settled</span>
          </div>
          <div className="grid sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
            <Stat label="amount" value="25 sats" />
            <Stat label="route" value="/api/research" />
            <Stat label="auth" value="Supabase" />
            <Stat label="storage" value="run history" />
          </div>
        </div>
      </div>
    </section>
  )
}

function StepCard({
  step,
  align,
}: {
  step: { n: string; title: string; desc: string; code: string }
  align: "left" | "right"
}) {
  return (
    <div className={align === "right" ? "lg:text-right" : "lg:text-left"}>
      <div className="lg:hidden mb-3 flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
        <span className="border border-lightning px-1.5 py-0.5">{step.n}</span>
        <span>step</span>
      </div>
      <h3 className="text-2xl font-medium tracking-tight text-balance">{step.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-md lg:inline-block">
        {step.desc}
      </p>
      <div
        className={`mt-4 inline-block border border-border bg-[#070707] px-3 py-2 text-[11px] text-foreground/90 ${
          align === "right" ? "lg:text-left" : ""
        }`}
      >
        <span className="text-muted-foreground select-none">{align === "right" ? "→ " : "$ "}</span>
        <span className="text-lightning">{step.code}</span>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5">
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-medium text-foreground">{value}</div>
    </div>
  )
}
