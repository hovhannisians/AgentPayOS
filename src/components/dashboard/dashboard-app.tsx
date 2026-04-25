"use client";

import { useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AgentEvent = {
  type: string;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
};

type DashboardRun = {
  id: string;
  topic: string;
  status: string;
  priceSats: number | null;
  createdAt: string;
  summary: string | null;
};

type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: string | null;
  createdAt: string;
};

type RunResponse = {
  ok: boolean;
  runId?: string;
  topic: string;
  events: AgentEvent[];
  result?: {
    paid?: boolean;
    priceSats?: number;
    result?: {
      summary?: string;
      keyFindings?: string[];
      recommendedActions?: string[];
    };
  };
  persistence?: {
    enabled: boolean;
    error?: string;
  };
};

type Section = "overview" | "run" | "history" | "api-keys" | "settings";

const navItems: Array<{ id: Section; label: string; hint: string }> = [
  { id: "overview", label: "overview", hint: "status" },
  { id: "run", label: "agent run", hint: "execute" },
  { id: "history", label: "history", hint: "results" },
  { id: "api-keys", label: "api keys", hint: "access" },
  { id: "settings", label: "settings", hint: "env" },
];

export function DashboardApp({
  userEmail,
  persistenceEnabled,
  initialRuns,
  initialApiKeys,
}: {
  userEmail: string;
  persistenceEnabled: boolean;
  initialRuns: DashboardRun[];
  initialApiKeys: ApiKey[];
}) {
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [topic, setTopic] = useState("agent-to-agent Lightning payments");
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [result, setResult] = useState<RunResponse["result"] | null>(null);
  const [runs, setRuns] = useState(initialRuns);
  const [apiKeys, setApiKeys] = useState(initialApiKeys);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [apiKeyName, setApiKeyName] = useState("Production agent key");
  const [status, setStatus] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isCreatingKey, setIsCreatingKey] = useState(false);

  const completedRuns = runs.filter((run) => run.status === "completed").length;
  const totalSats = runs.reduce((sum, run) => sum + (run.priceSats ?? 0), 0);
  const lastRun = runs[0] ?? null;
  const latestEvent = events.at(-1);
  const stats = useMemo(
    () => [
      ["runs", String(runs.length)],
      ["completed", String(completedRuns)],
      ["volume", `${totalSats} sats`],
      ["keys", String(apiKeys.length)],
    ],
    [apiKeys.length, completedRuns, runs.length, totalSats],
  );

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  async function runAgent() {
    const cleanTopic = topic.trim();

    if (!cleanTopic) {
      setStatus("Enter a topic first.");
      return;
    }

    setIsRunning(true);
    setStatus(null);
    setEvents([]);
    setResult(null);
    setActiveSection("run");

    try {
      const response = await fetch("/api/dashboard/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: cleanTopic }),
      });
      const payload = (await response.json()) as RunResponse;

      setEvents(payload.events ?? []);
      setResult(payload.result ?? null);

      if (payload.ok) {
        const message = payload.persistence?.error
          ? `Run completed, but save failed: ${payload.persistence.error}`
          : payload.persistence?.enabled === false
            ? "Run completed. Add SUPABASE_SERVICE_ROLE_KEY to persist runs."
            : "Run completed and saved.";
        setStatus(message);

        setRuns((current) => [
          {
            id: payload.runId ?? crypto.randomUUID(),
            topic: payload.topic,
            status: "completed",
            priceSats: payload.result?.priceSats ?? null,
            createdAt: new Date().toISOString(),
            summary: payload.result?.result?.summary ?? null,
          },
          ...current,
        ]);
      } else {
        const lastError = [...(payload.events ?? [])]
          .reverse()
          .find((event) => event.type === "error");
        setStatus(lastError?.message ?? "Run failed.");
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Run failed.");
    } finally {
      setIsRunning(false);
    }
  }

  async function createApiKey() {
    setIsCreatingKey(true);
    setNewApiKey(null);
    setStatus(null);

    try {
      const response = await fetch("/api/dashboard/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: apiKeyName }),
      });
      const payload = (await response.json()) as {
        apiKey?: string;
        record?: {
          id: string;
          name: string;
          prefix: string;
          created_at: string;
        };
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.record || !payload.apiKey) {
        setStatus(payload.message ?? payload.error ?? "Could not create API key.");
        return;
      }

      setNewApiKey(payload.apiKey);
      setApiKeys((current) => [
        {
          id: payload.record?.id ?? crypto.randomUUID(),
          name: payload.record?.name ?? apiKeyName,
          prefix: payload.record?.prefix ?? payload.apiKey!.slice(0, 10),
          createdAt: payload.record?.created_at ?? new Date().toISOString(),
          lastUsedAt: null,
        },
        ...current,
      ]);
      setStatus("API key created. Copy it now; it will not be shown again.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not create API key.");
    } finally {
      setIsCreatingKey(false);
    }
  }

  async function revokeApiKey(id: string) {
    const response = await fetch(`/api/dashboard/api-keys?id=${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;
      setStatus(payload?.message ?? payload?.error ?? "Could not revoke API key.");
      return;
    }

    setApiKeys((current) => current.filter((key) => key.id !== id));
    setStatus("API key revoked.");
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-border bg-[#070707] lg:border-b-0 lg:border-r">
          <div className="sticky top-0 flex h-full min-h-screen flex-col p-5">
            <a href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center border border-lightning/60 text-lightning">
                ⚡
              </div>
              <span className="text-xs tracking-[0.2em]">
                AGENTPAY<span className="text-lightning">.OS</span>
              </span>
            </a>

            <div className="mt-8 border border-border bg-background p-4">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                signed_in
              </div>
              <div className="mt-2 truncate text-sm">{userEmail}</div>
            </div>

            <nav className="mt-6 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex w-full items-center justify-between border px-3 py-3 text-left text-xs transition-colors ${
                    activeSection === item.id
                      ? "border-lightning bg-lightning/10 text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px]">{item.hint}</span>
                </button>
              ))}
            </nav>

            <div className="mt-auto space-y-3 pt-8">
              <div className="border border-border p-3 text-[11px] leading-5 text-muted-foreground">
                Persistence:{" "}
                <span className={persistenceEnabled ? "text-lightning" : "text-destructive"}>
                  {persistenceEnabled ? "enabled" : "needs service key"}
                </span>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="w-full border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                sign_out
              </button>
            </div>
          </div>
        </aside>

        <section className="relative min-w-0">
          <div className="absolute inset-0 bg-grid-dots opacity-20 pointer-events-none" aria-hidden="true" />
          <div className="relative mx-auto max-w-[1400px] px-6 py-8 lg:px-10">
            <header className="mb-8 flex flex-col justify-between gap-6 border-b border-border pb-6 lg:flex-row lg:items-end">
              <div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-lightning">
                  dashboard / {activeSection}
                </div>
                <h1 className="mt-3 text-4xl font-medium tracking-tight">
                  Agent Economy Control Room
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Manage autonomous paid agent runs, L402 traces, research
                  outputs, and app-level API access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection("run")}
                className="inline-flex h-11 items-center justify-center gap-3 bg-lightning px-5 text-sm font-medium text-background transition-colors hover:bg-[var(--lightning-glow)]"
              >
                <span aria-hidden="true">⚡</span>
                new_run
              </button>
            </header>

            {status ? (
              <div className="mb-6 border border-border bg-card p-3 text-xs text-muted-foreground">
                {status}
              </div>
            ) : null}

            {activeSection === "overview" ? (
              <Overview stats={stats} lastRun={lastRun} latestEvent={latestEvent} />
            ) : null}

            {activeSection === "run" ? (
              <RunWorkspace
                topic={topic}
                setTopic={setTopic}
                isRunning={isRunning}
                runAgent={runAgent}
                events={events}
                result={result}
              />
            ) : null}

            {activeSection === "history" ? <RunHistory runs={runs} /> : null}

            {activeSection === "api-keys" ? (
              <ApiKeys
                apiKeys={apiKeys}
                newApiKey={newApiKey}
                apiKeyName={apiKeyName}
                setApiKeyName={setApiKeyName}
                createApiKey={createApiKey}
                revokeApiKey={revokeApiKey}
                isCreatingKey={isCreatingKey}
                persistenceEnabled={persistenceEnabled}
              />
            ) : null}

            {activeSection === "settings" ? (
              <Settings persistenceEnabled={persistenceEnabled} />
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

function Overview({
  stats,
  lastRun,
  latestEvent,
}: {
  stats: string[][];
  lastRun: DashboardRun | null;
  latestEvent?: AgentEvent;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-px border border-border bg-border md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-background p-5">
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {label}
            </div>
            <div className="mt-3 text-3xl font-medium">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-px border border-border bg-border lg:grid-cols-2">
        <Panel title="last_run">
          {lastRun ? (
            <div>
              <h3 className="text-xl font-medium">{lastRun.topic}</h3>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                {lastRun.summary ?? "No summary stored."}
              </p>
              <div className="mt-5 grid grid-cols-3 gap-px bg-border text-xs">
                <Metric label="status" value={lastRun.status} />
                <Metric label="price" value={`${lastRun.priceSats ?? 0} sats`} />
                <Metric label="created" value={new Date(lastRun.createdAt).toLocaleDateString()} />
              </div>
            </div>
          ) : (
            <Empty message="No agent runs yet." />
          )}
        </Panel>
        <Panel title="latest_event">
          {latestEvent ? (
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-lightning">
                {latestEvent.type}
              </div>
              <p className="mt-3 text-sm leading-6">{latestEvent.message}</p>
            </div>
          ) : (
            <Empty message="Run an agent task to stream events." />
          )}
        </Panel>
      </div>
    </div>
  );
}

function RunWorkspace({
  topic,
  setTopic,
  isRunning,
  runAgent,
  events,
  result,
}: {
  topic: string;
  setTopic: (topic: string) => void;
  isRunning: boolean;
  runAgent: () => void;
  events: AgentEvent[];
  result: RunResponse["result"] | null;
}) {
  return (
    <div className="grid gap-px border border-border bg-border lg:grid-cols-[0.85fr_1.15fr]">
      <Panel title="new_run">
        <label htmlFor="topic" className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          research_topic
        </label>
        <textarea
          id="topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          disabled={isRunning}
          className="mt-3 min-h-32 w-full resize-none border border-border bg-[#070707] p-4 text-sm outline-none transition-colors focus:border-lightning"
        />
        <button
          type="button"
          onClick={runAgent}
          disabled={isRunning}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-3 bg-lightning px-5 text-sm font-medium text-background transition-colors hover:bg-[var(--lightning-glow)] disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground"
        >
          <span aria-hidden="true">⚡</span>
          {isRunning ? "running..." : "Run Agent Task"}
        </button>
      </Panel>

      <Panel title="payment_trace">
        <EventList events={events} />
        {result?.result ? (
          <div className="mt-6 border border-border bg-[#070707] p-5">
            <div className="text-[10px] uppercase tracking-[0.2em] text-lightning">
              paid_result
            </div>
            <p className="mt-3 text-sm leading-7">{result.result.summary}</p>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}

function RunHistory({ runs }: { runs: DashboardRun[] }) {
  return (
    <div className="grid gap-px border border-border bg-border">
      {runs.length === 0 ? (
        <Empty message="No saved runs yet." />
      ) : (
        runs.map((run) => (
          <article key={run.id} className="grid gap-4 bg-background p-5 md:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-medium">{run.topic}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {run.summary ?? "No summary stored."}
              </p>
            </div>
            <div className="text-left text-xs text-muted-foreground md:text-right">
              <div>{run.status}</div>
              <div>{run.priceSats ?? 0} sats</div>
              <div>{new Date(run.createdAt).toLocaleString()}</div>
            </div>
          </article>
        ))
      )}
    </div>
  );
}

function ApiKeys({
  apiKeys,
  newApiKey,
  apiKeyName,
  setApiKeyName,
  createApiKey,
  revokeApiKey,
  isCreatingKey,
  persistenceEnabled,
}: {
  apiKeys: ApiKey[];
  newApiKey: string | null;
  apiKeyName: string;
  setApiKeyName: (name: string) => void;
  createApiKey: () => void;
  revokeApiKey: (id: string) => void;
  isCreatingKey: boolean;
  persistenceEnabled: boolean;
}) {
  return (
    <div className="grid gap-px border border-border bg-border lg:grid-cols-[0.8fr_1.2fr]">
      <Panel title="create_key">
        {!persistenceEnabled ? (
          <div className="mb-4 border border-destructive bg-destructive/10 p-3 text-xs">
            Add SUPABASE_SERVICE_ROLE_KEY to create/revoke API keys.
          </div>
        ) : null}
        <label htmlFor="key-name" className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          key_name
        </label>
        <input
          id="key-name"
          value={apiKeyName}
          onChange={(event) => setApiKeyName(event.target.value)}
          className="mt-3 h-11 w-full border border-border bg-[#070707] px-3 text-sm outline-none transition-colors focus:border-lightning"
        />
        <button
          type="button"
          onClick={createApiKey}
          disabled={isCreatingKey || !persistenceEnabled}
          className="mt-4 inline-flex h-11 w-full items-center justify-center bg-lightning px-4 text-sm font-medium text-background transition-colors hover:bg-[var(--lightning-glow)] disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground"
        >
          {isCreatingKey ? "creating..." : "Create API key"}
        </button>

        {newApiKey ? (
          <div className="mt-5 border border-lightning/40 bg-lightning/10 p-4">
            <div className="text-[10px] uppercase tracking-[0.2em] text-lightning">
              copy_once
            </div>
            <code className="mt-3 block break-all text-xs">{newApiKey}</code>
          </div>
        ) : null}
      </Panel>

      <Panel title="active_keys">
        <div className="space-y-2">
          {apiKeys.length === 0 ? (
            <Empty message="No API keys created." />
          ) : (
            apiKeys.map((apiKey) => (
              <div key={apiKey.id} className="grid gap-4 border border-border bg-[#070707] p-4 md:grid-cols-[1fr_auto]">
                <div>
                  <h3 className="text-sm font-medium">{apiKey.name}</h3>
                  <div className="mt-2 font-mono text-xs text-muted-foreground">
                    {apiKey.prefix}
                  </div>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    Created {new Date(apiKey.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => revokeApiKey(apiKey.id)}
                  className="border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-foreground"
                >
                  revoke
                </button>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}

function Settings({ persistenceEnabled }: { persistenceEnabled: boolean }) {
  const envRows = [
    ["Supabase auth", "NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY"],
    ["Persistence writes", "SUPABASE_SERVICE_ROLE_KEY"],
    ["Merchant wallet", "MDK_ACCESS_TOKEN + MDK_MNEMONIC"],
    ["Buyer wallet", "MDK_AGENT_ACCESS_TOKEN + MDK_AGENT_MNEMONIC"],
    ["Hackathon preview", "MDK_PREVIEW + NEXT_PUBLIC_MDK_PREVIEW"],
  ];

  return (
    <Panel title="configuration">
      <div className="mb-4 border border-border bg-[#070707] p-4 text-sm">
        Persistence writes are{" "}
        <span className={persistenceEnabled ? "text-lightning" : "text-destructive"}>
          {persistenceEnabled ? "enabled" : "disabled"}
        </span>
        .
      </div>
      <div className="grid gap-px border border-border bg-border">
        {envRows.map(([label, value]) => (
          <div key={label} className="grid gap-2 bg-background p-4 md:grid-cols-[220px_1fr]">
            <div className="text-sm">{label}</div>
            <code className="text-xs text-muted-foreground">{value}</code>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function EventList({ events }: { events: AgentEvent[] }) {
  return (
    <ol className="space-y-2">
      {events.length === 0 ? (
        <Empty message="Run an agent task to see the L402 payment trace." />
      ) : (
        events.map((event, index) => (
          <li key={`${event.timestamp}-${index}`} className="border border-border bg-[#070707] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-lightning">
                {event.type}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {new Date(event.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6">{event.message}</p>
            {event.data ? (
              <pre className="mt-3 overflow-x-auto border border-border bg-background p-3 text-[11px] leading-5 text-muted-foreground">
                {JSON.stringify(event.data, null, 2)}
              </pre>
            ) : null}
          </li>
        ))
      )}
    </ol>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-background p-6 lg:p-8">
      <div className="mb-6 border-b border-border pb-4">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </div>
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background p-3">
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 truncate text-sm">{value}</div>
    </div>
  );
}

function Empty({ message }: { message: string }) {
  return (
    <div className="border border-dashed border-border bg-[#070707] p-5 text-sm text-muted-foreground">
      {message}
    </div>
  );
}
