import { PageShell, H2 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "dashboard-client", title: "Dashboard client" },
  { id: "login", title: "Login" },
  { id: "run-agent", title: "Run agent" },
  { id: "api-keys", title: "API keys" },
]

export default function ClientSdkPage() {
  return (
    <PageShell
      section="sdk"
      title="Dashboard client"
      description="The browser code in this MVP is a Supabase-authenticated dashboard client, not a standalone payment SDK."
      toc={toc}
      pathname="/docs/sdk/client"
    >
      <H2 id="dashboard-client">Dashboard client</H2>
      <p>
        <code>src/components/dashboard/dashboard-app.tsx</code> is the main app
        client. It renders sidebar navigation, overview metrics, agent run
        controls, event traces, run history, API key management, and settings.
      </p>

      <H2 id="login">Login</H2>
      <p>
        <code>src/components/dashboard/login-form.tsx</code> signs users in or
        creates accounts through Supabase Auth.
      </p>
      <CodeBlock
        language="ts"
        code={`const supabase = createSupabaseBrowserClient()
await supabase.auth.signInWithPassword({ email, password })`}
      />

      <H2 id="run-agent">Run agent</H2>
      <p>
        The dashboard does not pay invoices in the browser. It calls a protected
        server route, which runs the agent loop with server-side MDK secrets.
      </p>
      <CodeBlock
        language="ts"
        code={`await fetch("/api/dashboard/run", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ topic }),
})`}
      />

      <H2 id="api-keys">API keys</H2>
      <p>
        API keys are created through <code>/api/dashboard/api-keys</code>. The
        raw key is shown once; only its SHA-256 hash and prefix are stored.
      </p>
    </PageShell>
  )
}
