import { PageShell, H2 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "how-it-works", title: "How it works" },
  { id: "in-this-app", title: "In this app" },
  { id: "preview", title: "Preview mode" },
]

export default function L402ConceptPage() {
  return (
    <PageShell
      section="concepts"
      title="The L402 protocol"
      description="How this MVP uses HTTP 402, a Lightning invoice, and a macaroon proof to unlock /api/research."
      toc={toc}
      pathname="/docs/concepts/l402"
    >
      <H2 id="how-it-works">How it works</H2>
      <CodeBlock
        language="text"
        code={`1. Client calls paid endpoint without credentials
2. Server returns HTTP 402 with { macaroon, invoice, paymentHash }
3. Buyer agent pays the invoice and receives a preimage
4. Buyer agent retries with Authorization: L402 <macaroon>:<preimage>
5. Server verifies proof and returns the paid result`}
      />

      <H2 id="in-this-app">In this app</H2>
      <ul>
        <li><code>/api/research</code> creates the 402 challenge.</li>
        <li><code>src/lib/agent/research-agent.ts</code> pays and retries.</li>
        <li><code>/api/dashboard/run</code> requires Supabase auth and persists the trace.</li>
        <li><code>/api/mdk</code> exposes the MDK control/webhook route.</li>
      </ul>

      <H2 id="preview">Preview mode</H2>
      <p>
        In local demo mode, <code>MDK_PREVIEW=true</code> marks the invoice as
        paid through MDK preview helpers. This avoids testnet <code>no_route</code>
        failures while preserving the L402 handshake.
      </p>
    </PageShell>
  )
}
