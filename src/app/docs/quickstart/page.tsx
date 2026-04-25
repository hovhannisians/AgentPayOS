import Link from "next/link"
import { PageShell, H2 } from "@/components/docs/page-shell"
import { Callout } from "@/components/docs/callout"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "env", title: "1. Configure env" },
  { id: "schema", title: "2. Create tables" },
  { id: "run", title: "3. Run the app" },
  { id: "dashboard", title: "4. Use dashboard" },
  { id: "what-happens", title: "What happens" },
]

export default function QuickstartPage() {
  return (
    <PageShell
      section="getting_started"
      title="Quickstart"
      description="Run the actual AgentPay OS dashboard: Supabase auth, MDK L402 paid research, preview payment fallback, and persisted run history."
      toc={toc}
      pathname="/docs/quickstart"
    >
      <Callout variant="tip" title="local_demo">
        For local hackathon demos, keep <code>MDK_PREVIEW=true</code>. You will
        still see a real L402 challenge, but the payment is marked through MDK
        preview mode so signet liquidity does not block the demo.
      </Callout>

      <H2 id="env">1. Configure env</H2>
      <CodeBlock
        language="bash"
        filename=".env.local"
        code={`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

MDK_ACCESS_TOKEN=...
MDK_MNEMONIC="seller wallet mnemonic"

MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"

MDK_PREVIEW=true
NEXT_PUBLIC_MDK_PREVIEW=true`}
      />

      <p>
        <code>SUPABASE_SERVICE_ROLE_KEY</code> is required for server-side
        persistence and API key creation. Without it, auth works, but the
        dashboard warns that persistence writes are disabled.
      </p>

      <H2 id="schema">2. Create tables</H2>
      <p>
        Open the Supabase SQL editor and run <code>supabase/schema.sql</code>.
        It creates run history, payment events, research results, and hashed API
        key records with row-level security.
      </p>

      <CodeBlock
        language="bash"
        code={`# File to paste into Supabase SQL editor
supabase/schema.sql`}
      />

      <H2 id="run">3. Run the app</H2>
      <CodeBlock
        language="bash"
        code={`pnpm install
pnpm dev`}
      />

      <H2 id="dashboard">4. Use dashboard</H2>
      <ol>
        <li>Open <code>/login</code> and create or sign into an account.</li>
        <li>Go to <code>/dashboard</code>.</li>
        <li>Run an agent task from the <strong>agent run</strong> section.</li>
        <li>Watch the L402 event trace and paid research result.</li>
        <li>Create API keys from the <strong>api keys</strong> section if service-role persistence is enabled.</li>
      </ol>

      <H2 id="what-happens">What happens</H2>
      <CodeBlock
        language="text"
        filename="trace.txt"
        code={`decision: buyer agent needs paid research
request: POST /api/research
payment_required: HTTP 402 with MDK invoice
payment_sent: payInvoice() or preview payment
service_retry: Authorization: L402 <macaroon>:<preimage>
service_delivered: paid JSON result returned`}
      />

      <p>
        For route-level details, see <Link href="/docs/api/with-l402">the L402
        route docs</Link>.
      </p>
    </PageShell>
  )
}
