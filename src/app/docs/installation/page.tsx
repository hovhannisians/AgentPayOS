import { PageShell, H2, H3 } from "@/components/docs/page-shell"
import { Callout } from "@/components/docs/callout"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "packages", title: "Packages" },
  { id: "supabase", title: "Supabase" },
  { id: "mdk", title: "MoneyDevKit" },
  { id: "preview", title: "Preview mode" },
  { id: "production", title: "Production notes" },
]

export default function InstallationPage() {
  return (
    <PageShell
      section="getting_started"
      title="Installation"
      description="Install and configure the actual AgentPay OS MVP: Next.js, Supabase auth/storage, MoneyDevKit L402 payments, and local preview mode."
      toc={toc}
      pathname="/docs/installation"
    >
      <H2 id="packages">Packages</H2>
      <p>The app uses these core packages:</p>
      <table>
        <thead>
          <tr>
            <th>package</th>
            <th>used for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>@moneydevkit/nextjs</code></td>
            <td>L402 middleware, checkout route, hosted checkout components.</td>
          </tr>
          <tr>
            <td><code>@moneydevkit/core</code></td>
            <td>Wallet node utilities, preview payment helpers, invoice payment.</td>
          </tr>
          <tr>
            <td><code>@supabase/ssr</code></td>
            <td>Server/client auth helpers and middleware session refresh.</td>
          </tr>
          <tr>
            <td><code>@supabase/supabase-js</code></td>
            <td>Service-role persistence for run history and API keys.</td>
          </tr>
        </tbody>
      </table>

      <H2 id="supabase">Supabase</H2>
      <p>Create a Supabase project, then add:</p>
      <CodeBlock
        language="bash"
        filename=".env.local"
        code={`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...`}
      />
      <p>
        Run <code>supabase/schema.sql</code> in the SQL editor. The service role
        key is only used server-side for inserts and API key management.
      </p>

      <H2 id="mdk">MoneyDevKit</H2>
      <p>Authorize the project and create MDK credentials:</p>
      <CodeBlock
        language="bash"
        code={`npx @moneydevkit/create`}
      />
      <p>Then configure seller and buyer wallets:</p>
      <CodeBlock
        language="bash"
        filename=".env.local"
        code={`MDK_ACCESS_TOKEN=...
MDK_MNEMONIC="seller wallet mnemonic"

MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"`}
      />

      <Callout variant="warning" title="wallet_separation">
        The seller wallet receives payments for <code>/api/research</code>. The
        buyer wallet pays the invoice. In production they should be separate and
        the buyer wallet needs outbound Lightning capacity.
      </Callout>

      <H2 id="preview">Preview mode</H2>
      <p>
        Local signet routing can fail with <code>no_route</code>. For demos,
        enable MDK preview mode:
      </p>
      <CodeBlock
        language="bash"
        filename=".env.local"
        code={`MDK_PREVIEW=true
NEXT_PUBLIC_MDK_PREVIEW=true`}
      />
      <p>
        Preview mode still exercises the L402 challenge/retry flow, but marks
        the invoice paid through MDK preview APIs instead of requiring a routed
        Lightning payment.
      </p>

      <H2 id="production">Production notes</H2>
      <H3 id="public-url">Public webhook URL</H3>
      <p>
        Real MDK invoice minting needs a reachable <code>/api/mdk</code> URL.
        Deploy the app or expose it through a tunnel while developing.
      </p>
      <H3 id="api-keys">API keys</H3>
      <p>
        Dashboard API keys are generated once, stored only as SHA-256 hashes,
        and can be revoked. They are ready for future service/API access control.
      </p>
    </PageShell>
  )
}
