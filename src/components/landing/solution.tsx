export function Solution() {
  const features = [
    {
      n: "01",
      title: "Pay-per-request APIs",
      desc: "Slap an L402 paywall on any endpoint. Charge fractions of a cent per call. No accounts, no API keys, no invoices.",
      visual: <ApiVisual />,
    },
    {
      n: "02",
      title: "Agent-to-agent transactions",
      desc: "Agents pay other agents directly. Build economies of specialists where each one earns by doing what it's best at.",
      visual: <A2aVisual />,
    },
    {
      n: "03",
      title: "Instant micropayments",
      desc: "Sub-cent settlement, sub-second finality, zero chargebacks. Lightning was made for this exact workload.",
      visual: <MicroVisual />,
    },
  ]

  return (
    <section id="solution" className="relative py-28 lg:py-36 border-t border-border">
      <div className="absolute inset-0 bg-grid-dots opacity-20 pointer-events-none" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
              <span className="block w-6 h-px bg-lightning" />
              {`// the_layer`}
            </span>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[64px] leading-[1.0] tracking-tight font-medium text-balance">
              Introducing the <br />
              <span className="text-lightning">Agent Economy</span> Layer
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              A primitive that lets agents pay for APIs, sell their services, and earn revenue
              autonomously. Powered by Lightning — instant, global, programmable money for
              software that thinks.
            </p>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid md:grid-cols-3 gap-px bg-border border border-border">
          {features.map((f) => (
            <article
              key={f.n}
              className="group relative bg-background p-6 lg:p-8 flex flex-col min-h-[420px] hover:bg-card transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                <span>{f.n} / 03</span>
                <span className="text-lightning">●</span>
              </div>

              <div className="relative mt-8 mb-6 h-40 border border-border bg-[#070707] overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-30" aria-hidden="true" />
                {f.visual}
              </div>

              <h3 className="text-xl lg:text-2xl font-medium tracking-tight text-balance">
                {f.title}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>

              <div className="mt-auto pt-6 flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">→ docs</span>
                <span className="text-foreground group-hover:text-lightning transition-colors">
                  read more
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ApiVisual() {
  return (
    <svg viewBox="0 0 240 160" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <g fontFamily="var(--font-geist-mono)" fontSize="9">
        <text x="14" y="28" fill="#888">
          GET /v1/research
        </text>
        <text x="14" y="46" fill="#f5f5f5">
          → 402 Payment Required
        </text>
        <line x1="14" y1="58" x2="226" y2="58" stroke="#1f1f1f" />
        <text x="14" y="78" fill="#888">
          ⚡ pay 25 sats
        </text>
        <text x="14" y="96" fill="#f7931a">
          → 200 OK
        </text>
        <line x1="14" y1="108" x2="226" y2="108" stroke="#1f1f1f" />
        <text x="14" y="128" fill="#888">
          {`{ "result": [...] }`}
        </text>
        <text x="14" y="146" fill="#888" opacity="0.5">
          time: 0.087s
        </text>
      </g>
      <rect
        x="6"
        y="6"
        width="228"
        height="148"
        fill="none"
        stroke="#f7931a"
        strokeOpacity="0.15"
      />
    </svg>
  )
}

function A2aVisual() {
  return (
    <svg viewBox="0 0 240 160" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <marker id="a2a-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0,0 6,3 0,6" fill="#f7931a" />
        </marker>
      </defs>
      {/* nodes */}
      {[
        { x: 40, y: 40, label: "agent_a" },
        { x: 200, y: 40, label: "agent_b" },
        { x: 40, y: 120, label: "agent_c" },
        { x: 200, y: 120, label: "agent_d" },
      ].map((n) => (
        <g key={n.label}>
          <rect x={n.x - 22} y={n.y - 10} width="44" height="20" stroke="#f5f5f5" fill="#0a0a0a" />
          <text
            x={n.x}
            y={n.y + 4}
            textAnchor="middle"
            fill="#f5f5f5"
            fontSize="8"
            fontFamily="var(--font-geist-mono)"
          >
            {n.label}
          </text>
        </g>
      ))}
      <g
        stroke="#f7931a"
        strokeWidth="1"
        strokeDasharray="3 3"
        markerEnd="url(#a2a-arrow)"
        fill="none"
      >
        <line x1="62" y1="40" x2="178" y2="40" />
        <line x1="200" y1="58" x2="200" y2="102" />
        <line x1="178" y1="120" x2="62" y2="120" />
        <line x1="40" y1="102" x2="40" y2="58" />
      </g>
      <g fontFamily="var(--font-geist-mono)" fontSize="8" fill="#f7931a">
        <text x="120" y="34" textAnchor="middle">
          120 sats
        </text>
        <text x="120" y="132" textAnchor="middle">
          80 sats
        </text>
      </g>
    </svg>
  )
}

function MicroVisual() {
  const bars = Array.from({ length: 32 }, (_, i) => i)
  return (
    <svg viewBox="0 0 240 160" className="absolute inset-0 w-full h-full" aria-hidden="true">
      <text
        x="12"
        y="22"
        fill="#888"
        fontSize="9"
        fontFamily="var(--font-geist-mono)"
        letterSpacing="0.1em"
      >
        SETTLEMENT_LATENCY (ms)
      </text>
      {bars.map((i) => {
        const h = 14 + Math.abs(Math.sin(i * 0.7) * 70) + (i % 5) * 4
        const x = 14 + i * 7
        return (
          <rect
            key={i}
            x={x}
            y={150 - h}
            width="4"
            height={h}
            fill={i > 26 ? "#f7931a" : "#444"}
          />
        )
      })}
      <line x1="0" y1="80" x2="240" y2="80" stroke="#f7931a" strokeOpacity="0.3" strokeDasharray="2 4" />
      <text x="226" y="76" textAnchor="end" fontSize="8" fill="#f7931a" fontFamily="var(--font-geist-mono)">
        preview/local
      </text>
    </svg>
  )
}
