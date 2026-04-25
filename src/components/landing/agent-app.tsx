"use client"

import { useMemo, useState } from "react"

type AgentEvent = {
  type:
    | "decision"
    | "service_request"
    | "payment_required"
    | "payment_sent"
    | "service_retry"
    | "service_delivered"
    | "error"
  message: string
  timestamp: string
  data?: Record<string, unknown>
}

type AgentRunResponse = {
  ok: boolean
  topic: string
  events: AgentEvent[]
  result?: unknown
}

const eventLabels: Record<AgentEvent["type"], string> = {
  decision: "decision",
  service_request: "request",
  payment_required: "402",
  payment_sent: "paid",
  service_retry: "retry",
  service_delivered: "delivered",
  error: "error",
}

const initialEvents: AgentEvent[] = [
  {
    type: "decision",
    message: "Ready. The buyer agent is waiting for a paid service task.",
    timestamp: "ready",
  },
]

function formatTime(timestamp: string) {
  if (timestamp === "ready") return "--:--:--"

  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(timestamp))
}

function getPaidResult(result: unknown) {
  if (!result || typeof result !== "object") return null

  return result as {
    priceSats?: number
    result?: {
      summary?: string
      keyFindings?: string[]
      recommendedActions?: string[]
    }
  }
}

export function AgentApp() {
  const [topic, setTopic] = useState("agent-to-agent Lightning payments")
  const [events, setEvents] = useState<AgentEvent[]>(initialEvents)
  const [result, setResult] = useState<unknown>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const paidResult = getPaidResult(result)
  const delivered = events.some((event) => event.type === "service_delivered")
  const paymentEvent = useMemo(
    () => events.find((event) => event.type === "payment_sent"),
    [events],
  )
  const canRun = !isRunning && topic.trim().length > 0

  async function runAgentTask() {
    const cleanTopic = topic.trim()

    if (!cleanTopic) {
      setError("Enter a research topic before running the agent.")
      return
    }

    setIsRunning(true)
    setError(null)
    setResult(null)
    setEvents([
      {
        type: "decision",
        message: "User triggered the buyer agent task.",
        timestamp: new Date().toISOString(),
        data: { topic: cleanTopic },
      },
      {
        type: "service_request",
        message: "Dashboard handed control to the server-side agent loop.",
        timestamp: new Date().toISOString(),
        data: { endpoint: "/api/agent/run" },
      },
    ])

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 120_000)

    try {
      const response = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: cleanTopic }),
        signal: controller.signal,
      })
      const payload = (await response.json().catch(() => null)) as
        | AgentRunResponse
        | null

      if (!payload?.events) {
        throw new Error("Agent endpoint returned an invalid response.")
      }

      setEvents(payload.events)
      setResult(payload.result ?? null)

      if (!response.ok || !payload.ok) {
        const lastError = [...payload.events].reverse().find((event) => event.type === "error")
        setError(lastError?.message ?? "Agent run did not complete. Inspect the trace below.")
      }
    } catch (runError) {
      const message =
        runError instanceof DOMException && runError.name === "AbortError"
          ? "Agent run timed out after 120 seconds."
          : runError instanceof Error
            ? runError.message
            : "Agent run failed."

      setError(message)
      setEvents((current) => [
        ...current,
        {
          type: "error",
          message,
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      window.clearTimeout(timeout)
      setIsRunning(false)
    }
  }

  return (
    <section id="app" className="relative py-28 lg:py-36 border-t border-border">
      <div className="absolute inset-0 bg-grid-dots opacity-20 pointer-events-none" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1320px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-lightning">
              <span className="block w-6 h-px bg-lightning" />
              {"// live_app"}
            </span>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[64px] leading-[1.0] tracking-tight font-medium text-balance">
              Run the real <br />
              <span className="text-lightning">agent payment loop</span>.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-muted-foreground leading-relaxed max-w-md">
            This panel is wired to the actual API routes in this project. The
            agent calls a paid research API, receives an L402 invoice, pays it
            through MDK, retries with proof, and returns the paid result.
          </p>
        </div>

        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-px bg-border border border-border">
          <div className="bg-background p-6 lg:p-8">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                ~/agentpay/run
              </div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-lightning">
                {isRunning ? "running" : delivered ? "paid" : "ready"}
              </div>
            </div>

            <label htmlFor="agent-topic" className="mt-8 block text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
              research_topic
            </label>
            <textarea
              id="agent-topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              disabled={isRunning}
              className="mt-3 min-h-28 w-full resize-none border border-border bg-[#070707] p-4 text-sm text-foreground outline-none transition-colors focus:border-lightning"
              placeholder="What should the buyer agent research?"
            />

            <button
              type="button"
              onClick={runAgentTask}
              disabled={!canRun}
              aria-busy={isRunning}
              className="mt-4 group inline-flex items-center justify-center gap-3 px-5 h-12 w-full bg-lightning text-background hover:bg-[var(--lightning-glow)] transition-colors disabled:bg-border disabled:text-muted-foreground disabled:cursor-not-allowed"
            >
              <span aria-hidden="true">⚡</span>
              <span className="text-sm font-medium tracking-wide">
                {isRunning ? "Paying invoice..." : "Run Agent Task"}
              </span>
              <span aria-hidden="true">→</span>
            </button>

            {error && (
              <div className="mt-4 border border-destructive bg-destructive/10 p-3 text-xs text-foreground">
                {error}
              </div>
            )}

            <div className="mt-6 grid gap-px bg-border border border-border text-[11px]">
              <Status label="service" value="/api/research" />
              <Status label="price" value={`${paidResult?.priceSats ?? 25} sats`} />
              <Status label="payment_proof" value={paymentEvent ? "preimage received" : "pending"} />
              <Status label="delivery" value={delivered ? "result unlocked" : "waiting"} />
            </div>
          </div>

          <div className="bg-background p-6 lg:p-8">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  event_stream
                </div>
                <h3 className="mt-2 text-2xl font-medium tracking-tight">Observable L402 trace</h3>
              </div>
              <div className="border border-border px-2 py-1 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                {events.length} events
              </div>
            </div>

            <ol className="mt-6 space-y-2">
              {events.map((item, index) => (
                <li
                  key={`${item.timestamp}-${index}`}
                  className="grid sm:grid-cols-[7rem_1fr] gap-3 border border-border bg-[#070707] p-3"
                >
                  <div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {formatTime(item.timestamp)}
                    </div>
                    <div className="mt-2 inline-flex border border-lightning/30 px-2 py-1 text-[10px] tracking-[0.16em] uppercase text-lightning">
                      {eventLabels[item.type]}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm leading-6 text-foreground">{item.message}</p>
                    {item.data && (
                      <pre className="mt-3 overflow-x-auto border border-border bg-background p-3 text-[11px] leading-5 text-muted-foreground">
                        {JSON.stringify(item.data, null, 2)}
                      </pre>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="border border-t-0 border-border bg-background p-6 lg:p-8">
          <div className="grid lg:grid-cols-[0.4fr_0.6fr] gap-8">
            <div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                paid_output
              </div>
              <h3 className="mt-2 text-3xl font-medium tracking-tight">Research result</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                This output appears only after the service accepts the L402
                authorization generated from the Lightning payment preimage.
              </p>
            </div>

            {paidResult?.result ? (
              <div className="space-y-4">
                <div className="border border-border bg-[#070707] p-5">
                  <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                    summary
                  </div>
                  <p className="mt-3 text-sm leading-7 text-foreground">{paidResult.result.summary}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-px bg-border border border-border">
                  <ResultList title="key_findings" items={paidResult.result.keyFindings ?? []} />
                  <ResultList title="recommended_actions" items={paidResult.result.recommendedActions ?? []} />
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-border bg-[#070707] p-8 text-sm text-muted-foreground">
                No paid result yet. Run the agent task to execute the full loop.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Status({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 bg-background p-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right text-foreground">{value}</span>
    </div>
  )
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="bg-background p-5">
      <div className="text-[10px] tracking-[0.2em] uppercase text-lightning">{title}</div>
      <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-lightning" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
