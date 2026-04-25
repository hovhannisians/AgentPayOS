export function CTA() {
  return (
    <section id="cta" className="relative py-28 lg:py-40 border-t border-border overflow-hidden">
      {/* Big ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(247,147,26,0.18) 0%, rgba(247,147,26,0) 70%)",
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-grid opacity-40 mask-fade-b pointer-events-none" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1320px] px-6 lg:px-10 text-center">
        <div className="mx-auto inline-flex items-center gap-2 border border-lightning/30 bg-lightning/[0.06] px-3 py-1.5 text-[10px] tracking-[0.25em] uppercase text-lightning">
          <span className="block w-1.5 h-1.5 rounded-full bg-lightning pulse-dot" />
          dashboard · ready
        </div>

        <h2 className="mt-8 text-5xl sm:text-6xl lg:text-[120px] leading-[0.92] tracking-tight font-medium text-balance">
          Make your <br />
          agents <span className="text-lightning glow-orange-strong">earn</span>
          <span className="text-lightning">.</span>
        </h2>

        <p className="mt-8 mx-auto max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          Sign in, create API keys, run the paid research agent, and review the
          persisted L402 payment trace from the dashboard.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="/dashboard"
            className="group inline-flex items-center gap-3 px-6 h-12 bg-lightning text-background hover:bg-[var(--lightning-glow)] transition-colors"
          >
            <span aria-hidden="true">⚡</span>
            <span className="text-sm font-medium">Open Dashboard</span>
            <span aria-hidden="true">→</span>
          </a>
          <a
            href="/login"
            className="inline-flex items-center gap-3 px-6 h-12 border border-border hover:border-foreground/40 bg-background/60 backdrop-blur-sm transition-colors"
          >
            <span className="text-lightning" aria-hidden="true">
              ◈
            </span>
            <span className="text-sm">Sign in</span>
          </a>
        </div>

        {/* Big bolt watermark */}
        <div className="relative mt-20 select-none" aria-hidden="true">
          <div className="text-[180px] sm:text-[260px] lg:text-[360px] leading-none font-medium text-lightning/[0.06] tracking-tighter">
            ⚡
          </div>
        </div>
      </div>
    </section>
  )
}
