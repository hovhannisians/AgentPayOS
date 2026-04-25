import { NetworkGraph } from "./network-graph"

export function Hero() {
  return (
    <section className="relative pt-28 pb-24 lg:pt-40 lg:pb-32 overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" aria-hidden="true" />
      {/* Ambient orange glow */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(247,147,26,0.18) 0%, rgba(247,147,26,0) 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1320px] px-6 lg:px-10">
        {/* Top status pill */}
        <div className="flex justify-center fade-up">
          <div className="inline-flex items-center gap-3 border border-border bg-card/60 backdrop-blur-sm px-3 py-1.5 text-[11px] text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lightning opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lightning" />
            </span>
            <span className="tracking-[0.18em] uppercase">v0.1.0 · hackathon MVP · live</span>
            <span className="text-border">|</span>
            <a href="#app" className="text-foreground hover:text-lightning transition-colors">
              run the app →
            </a>
          </div>
        </div>

        {/* Headline */}
        <h1 className="mt-10 text-center text-balance fade-up [animation-delay:80ms] text-5xl sm:text-6xl lg:text-[88px] leading-[0.95] tracking-tight font-medium">
          <span className="block">Agents can work.</span>
          <span className="block">
            Now they can <span className="text-lightning glow-orange">pay</span>
            <span className="text-lightning">.</span>
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mt-8 mx-auto max-w-2xl text-center text-base sm:text-lg text-muted-foreground leading-relaxed fade-up [animation-delay:160ms]">
          A working app where a logged-in user runs a buyer agent, hits a paid
          research API, receives an L402 invoice, pays through MDK, retries with
          proof, and stores the full trace in Supabase.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 fade-up [animation-delay:240ms]">
          <a
            href="#app"
            className="group relative inline-flex items-center gap-3 px-5 h-11 bg-lightning text-background hover:bg-[var(--lightning-glow)] transition-colors"
          >
            <span aria-hidden="true">⚡</span>
            <span className="text-sm font-medium tracking-wide">Run Agent Task</span>
            <span className="text-sm" aria-hidden="true">
              →
            </span>
          </a>
          <a
            href="#app"
            className="inline-flex items-center gap-3 px-5 h-11 border border-border bg-card/40 hover:bg-card hover:border-foreground/40 transition-colors"
          >
            <span className="text-muted-foreground" aria-hidden="true">
              ▶
            </span>
            <span className="text-sm">View App</span>
          </a>
        </div>

        {/* Spec strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] tracking-[0.2em] uppercase text-muted-foreground fade-up [animation-delay:320ms]">
          <span>Supabase auth</span>
          <span className="text-border">·</span>
          <span>L402 native</span>
          <span className="text-border">·</span>
          <span>MDK preview fallback</span>
          <span className="text-border">·</span>
          <span>API keys + run history</span>
        </div>

        {/* Network visual */}
        <div className="relative mt-20 lg:mt-24 fade-up [animation-delay:400ms]">
          {/* Top metadata bar */}
          <div className="flex items-center justify-between border-b-0 border border-border bg-card/40 backdrop-blur-sm px-4 h-9 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="block w-2 h-2 rounded-full bg-border" />
                <span className="block w-2 h-2 rounded-full bg-border" />
                <span className="block w-2 h-2 rounded-full bg-lightning" />
              </div>
              <span>~/agentpay/network.live</span>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <span>route: /api/research</span>
              <span>price: 25 sats</span>
              <span className="text-lightning">● streaming</span>
            </div>
          </div>

          {/* Graph viewport */}
          <div className="relative border border-border bg-[radial-gradient(ellipse_at_center,_rgba(247,147,26,0.04)_0%,_rgba(0,0,0,0)_70%)] aspect-[16/10] sm:aspect-[16/8]">
            <div className="absolute inset-0 bg-grid-dots opacity-40 pointer-events-none" aria-hidden="true" />
            <div className="absolute inset-0 scanline pointer-events-none" aria-hidden="true" />
            <NetworkGraph />

            {/* Floating receipt */}
            <div className="hidden md:block absolute top-6 right-6 border border-border bg-background/85 backdrop-blur-md p-3 w-64 text-[11px]">
              <div className="flex items-center justify-between text-muted-foreground tracking-[0.15em] uppercase text-[9px]">
                <span>invoice</span>
                <span className="text-lightning">paid</span>
              </div>
              <div className="mt-2 font-medium truncate text-foreground">
                lnbc25n1p3...research
              </div>
              <div className="mt-3 grid grid-cols-2 gap-y-1 text-[10px]">
                <span className="text-muted-foreground">amount</span>
                <span className="text-right text-foreground">25 sats</span>
                <span className="text-muted-foreground">mode</span>
                <span className="text-right text-foreground">preview/local</span>
                <span className="text-muted-foreground">agent</span>
                <span className="text-right text-foreground">buyer_agent</span>
              </div>
            </div>

            {/* Floating call */}
            <div className="hidden md:block absolute bottom-6 left-6 border border-border bg-background/85 backdrop-blur-md p-3 w-72 text-[11px]">
              <div className="text-muted-foreground tracking-[0.15em] uppercase text-[9px]">
                outgoing call
              </div>
              <div className="mt-2 text-foreground">
                <span className="text-lightning">POST</span>{" "}
                <span>/api/dashboard/run</span>
              </div>
              <div className="mt-1 text-muted-foreground">
                → L402 challenge, pay, retry, persist trace
              </div>
            </div>
          </div>

          {/* Bottom footer bar */}
          <div className="flex items-center justify-between border border-t-0 border-border bg-card/40 backdrop-blur-sm px-4 h-9 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            <span>user → dashboard → buyer_agent → paid_research_api</span>
            <span className="hidden sm:inline">events persisted in Supabase</span>
          </div>
        </div>
      </div>
    </section>
  )
}
