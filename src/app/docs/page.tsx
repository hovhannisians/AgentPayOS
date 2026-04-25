import Link from "next/link"
import { PageShell, H2, H3 } from "@/components/docs/page-shell"
import { Callout } from "@/components/docs/callout"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "what-this-app-is", title: "What this app is" },
  { id: "runtime-flow", title: "Runtime flow" },
  { id: "core-pieces", title: "Core pieces" },
  { id: "local-demo-mode", title: "Local demo mode" },
  { id: "next-steps", title: "Next steps" },
]

export default function IntroductionPage() {
  return (
    <PageShell
      section="getting_started"
      title="Introduction"
      description="AgentPay OS is a working Next.js MVP for an AI Agent Economy: authenticated users run a buyer agent that pays an L402-protected research API over MoneyDevKit Lightning and stores the trace in Supabase."
      toc={toc}
      pathname="/docs"
    >
      <p>
        This repository is not a generic SDK mock. It is an end-to-end app with
        a landing page, Supabase login, protected dashboard, paid research API,
        autonomous agent loop, preview-mode local payments, and persisted run
        history.
      </p>

      <Callout variant="tip" title="current_mvp">
        The dashboard calls <code>/api/dashboard/run</code>. That server route
        runs the buyer agent, which calls <code>/api/research</code>, receives
        an L402 invoice, pays or preview-pays it, retries with proof, then stores
        events/results in Supabase when the service role key and schema exist.
      </Callout>

      <H2 id="what-this-app-is">What this app is</H2>
      <ul>
        <li>Marketing homepage using the AgentPay OS visual system.</li>
        <li>Supabase email/password auth at <code>/login</code>.</li>
        <li>Protected dashboard at <code>/dashboard</code>.</li>
        <li>Paid API route at <code>/api/research</code>.</li>
        <li>Agent runner at <code>/api/dashboard/run</code> and <code>/api/agent/run</code>.</li>
        <li>MDK route handler at <code>/api/mdk</code> for checkout/webhook control.</li>
        <li>API key management at <code>/api/dashboard/api-keys</code>.</li>
      </ul>

      <H2 id="runtime-flow">Runtime flow</H2>
      <CodeBlock
        language="text"
        filename="flow.txt"
        code={`User signs in with Supabase
  ↓
Dashboard POST /api/dashboard/run
  ↓
Buyer agent POST /api/research
  ↓
MDK returns HTTP 402 with { macaroon, invoice, paymentHash }
  ↓
Agent pays invoice with MDK wallet or marks preview payment
  ↓
Agent retries /api/research with Authorization: L402 <macaroon>:<preimage>
  ↓
Research result is returned and optionally persisted in Supabase`}
      />

      <H2 id="core-pieces">Core pieces</H2>
      <H3 id="supabase">Supabase dashboard</H3>
      <p>
        Supabase handles user sessions and dashboard access. The database schema
        in <code>supabase/schema.sql</code> defines <code>agent_runs</code>,{" "}
        <code>payment_events</code>, <code>research_results</code>, and{" "}
        <code>api_keys</code>.
      </p>

      <H3 id="mdk-l402">MoneyDevKit L402</H3>
      <p>
        The paid research route uses <code>withDeferredSettlement</code> from{" "}
        <code>@moneydevkit/nextjs/server</code>. Unpaid calls return HTTP 402.
        Paid retries execute the handler and settle only after the result is
        prepared.
      </p>

      <H3 id="agent-loop">Agent loop</H3>
      <p>
        <code>src/lib/agent/research-agent.ts</code> owns the autonomous flow:
        decide, request service, parse challenge, pay, retry, and return a full
        event log.
      </p>

      <H2 id="local-demo-mode">Local demo mode</H2>
      <p>
        Real signet routing can fail with <code>no_route</code>. For hackathon
        demos, set <code>MDK_PREVIEW=true</code> and{" "}
        <code>NEXT_PUBLIC_MDK_PREVIEW=true</code>. The app still receives an
        L402 invoice challenge, but marks it paid through MDK preview APIs so the
        full product loop completes locally.
      </p>

      <H2 id="next-steps">Next steps</H2>
      <ul>
        <li>
          <Link href="/docs/installation">Installation</Link> — configure env,
          Supabase, and MDK.
        </li>
        <li>
          <Link href="/docs/quickstart">Quickstart</Link> — run the dashboard
          flow.
        </li>
        <li>
          <Link href="/docs/api/with-l402">L402 route</Link> — see the actual
          paid API implementation.
        </li>
      </ul>
    </PageShell>
  )
}
