import { PageShell, H2, H3 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "packages", title: "Packages" },
  { id: "mdk-route", title: "MDK route" },
  { id: "paid-route", title: "Paid route" },
  { id: "dashboard-route", title: "Dashboard route" },
  { id: "api-keys", title: "API keys" },
]

export default function ServerSdkPage() {
  return (
    <PageShell
      section="sdk"
      title="Server implementation"
      description="The actual server-side implementation uses Next.js App Router, MoneyDevKit route handlers, Supabase server clients, and a small agent orchestration module."
      toc={toc}
      pathname="/docs/sdk/server"
    >
      <H2 id="packages">Packages</H2>
      <CodeBlock
        language="bash"
        code={`pnpm add @moneydevkit/nextjs @moneydevkit/core
pnpm add @supabase/ssr @supabase/supabase-js`}
      />

      <H2 id="mdk-route">MDK route</H2>
      <p>
        <code>/api/mdk</code> exposes the MoneyDevKit unified route handler.
        MDK uses it for webhook/control-plane work when minting invoices.
      </p>
      <CodeBlock
        language="ts"
        filename="src/app/api/mdk/route.ts"
        code={`export const runtime = "nodejs"
export const maxDuration = 60

export { GET, POST } from "@moneydevkit/nextjs/server/route"`}
      />

      <H2 id="paid-route">Paid route</H2>
      <p>
        <code>/api/research</code> is the monetized service. It returns a 402
        challenge until the buyer agent retries with L402 proof.
      </p>
      <CodeBlock
        language="ts"
        filename="src/app/api/research/route.ts"
        code={`export const POST = withDeferredSettlement(
  { amount: 25, currency: "SAT", expirySeconds: 15 * 60 },
  researchHandler,
)`}
      />

      <H2 id="dashboard-route">Dashboard route</H2>
      <p>
        <code>/api/dashboard/run</code> requires a Supabase session, calls the
        agent loop, and persists run/event/result records with the service-role
        client when configured.
      </p>
      <CodeBlock
        language="ts"
        filename="src/app/api/dashboard/run/route.ts"
        code={`const supabase = await createSupabaseServerClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) return Response.json({ error: "unauthorized" }, { status: 401 })

const run = await runResearchAgent({ topic, origin })
await admin.from("agent_runs").insert({ user_id: user.id, topic, status })`}
      />

      <H2 id="api-keys">API keys</H2>
      <p>
        Dashboard API keys are generated once and stored only as SHA-256 hashes.
        This is implemented in <code>/api/dashboard/api-keys</code>.
      </p>
      <CodeBlock
        language="ts"
        code={`const apiKey = \`ap_\${randomBytes(24).toString("hex")}\`
const keyHash = createHash("sha256").update(apiKey).digest("hex")
await admin.from("api_keys").insert({ user_id, name, key_hash: keyHash, prefix })`}
      />

      <H3 id="schema">Schema</H3>
      <p>
        Run <code>supabase/schema.sql</code> to create the required tables and
        row-level security policies.
      </p>
    </PageShell>
  )
}
