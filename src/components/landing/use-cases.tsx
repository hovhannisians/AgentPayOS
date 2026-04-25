export function UseCases() {
  const cases = [
    {
      tag: "agent / research",
      title: "Paid AI research agents",
      desc: "Spin up agents that browse the web, query premium datasets, and pay for their own access. Bill the operator only on results.",
      stats: ["$0.012 / report", "12k reports/day", "97% margin"],
    },
    {
      tag: "agent / trading",
      title: "Autonomous trading bots",
      desc: "Bots that pay for signals, execute strategies, and split revenue with their data providers — programmatically, in real time.",
      stats: ["L402 proof", "24/7", "buyer wallet"],
    },
    {
      tag: "infra / market",
      title: "API marketplaces for agents",
      desc: "Publish a tool. Charge per call. Get paid the second an agent uses it. No Stripe, no invoices, no waiting period.",
      stats: ["L402 native", "global by default", "instant payouts"],
    },
    {
      tag: "human / hybrid",
      title: "Human-in-the-loop services",
      desc: "Agents escalate to humans for review, labeling, or approvals — and pay them per task. The operator keeps a margin.",
      stats: ["per-task billing", "global workforce", "no payroll"],
    },
  ]

  return (
    <section id="use-cases" className="relative py-28 lg:py-36 border-t border-border">
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 mb-16 items-end">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
              <span className="block w-6 h-px bg-lightning" />
              {`// in_the_wild`}
            </span>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] leading-[1.02] tracking-tight font-medium text-balance">
              What people are building.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-muted-foreground leading-relaxed max-w-md">
            A handful of patterns we&apos;ve seen ship in the first weeks. Most are running on
            mainnet. None ask you to call a sales team.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-border border border-border">
          {cases.map((c, i) => (
            <article
              key={c.title}
              className="group relative bg-background p-7 lg:p-9 hover:bg-card transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase">
                <span className="text-lightning">{c.tag}</span>
                <span className="text-muted-foreground">
                  {(i + 1).toString().padStart(2, "0")} / {cases.length.toString().padStart(2, "0")}
                </span>
              </div>

              <h3 className="mt-8 text-2xl lg:text-3xl font-medium tracking-tight text-balance">
                {c.title}
              </h3>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-lg">
                {c.desc}
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {c.stats.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 text-[11px] text-muted-foreground"
                  >
                    <span className="text-lightning">▸</span>
                    {s}
                  </span>
                ))}
              </div>

              <span
                className="absolute top-0 right-0 w-3 h-3 border-t border-r border-lightning/40 group-hover:border-lightning transition-colors"
                aria-hidden="true"
              />
              <span
                className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-lightning/40 group-hover:border-lightning transition-colors"
                aria-hidden="true"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
