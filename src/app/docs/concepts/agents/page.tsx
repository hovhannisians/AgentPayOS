import { PageShell, H2 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "dashboard", title: "Dashboard" },
  { id: "agent-loop", title: "Agent loop" },
  { id: "persistence", title: "Persistence" },
]

export default function AgentsConceptPage() {
  return (
    <PageShell
      section="concepts"
      title="Dashboard app flow"
      description="How the signed-in dashboard user triggers the autonomous buyer agent and stores the L402 payment trace."
      toc={toc}
      pathname="/docs/concepts/agents"
    >
      <H2 id="dashboard">Dashboard</H2>
      <p>
        Users sign in through Supabase and run tasks from <code>/dashboard</code>.
        The browser never sees MDK mnemonics; it calls the authenticated server
        route.
      </p>
      <CodeBlock
        language="ts"
        code={`await fetch("/api/dashboard/run", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ topic }),
})`}
      />

      <H2 id="agent-loop">Agent loop</H2>
      <p>
        The server route calls <code>runResearchAgent()</code>. That function
        requests the paid API, handles the 402 challenge, pays or preview-pays
        the invoice, retries, and returns an event log.
      </p>

      <H2 id="persistence">Persistence</H2>
      <p>
        With <code>SUPABASE_SERVICE_ROLE_KEY</code>, the server stores the run,
        every event, and the research output in Supabase. Without it, the run can
        still complete, but the dashboard warns that persistence is disabled.
      </p>
    </PageShell>
  )
}
