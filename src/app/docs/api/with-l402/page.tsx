import { PageShell, H2, H3 } from "@/components/docs/page-shell"
import { Callout } from "@/components/docs/callout"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "route", title: "Route" },
  { id: "challenge", title: "402 challenge" },
  { id: "retry", title: "Paid retry" },
  { id: "deferred", title: "Deferred settlement" },
  { id: "preview", title: "Preview mode" },
]

export default function WithL402Page() {
  return (
    <PageShell
      section="api_reference"
      title="Paid research route"
      description="The MVP uses @moneydevkit/nextjs/server withDeferredSettlement to protect POST /api/research behind an L402 invoice."
      toc={toc}
      pathname="/docs/api/with-l402"
    >
      <H2 id="route">Route</H2>
      <CodeBlock
        language="ts"
        filename="src/app/api/research/route.ts"
        code={`import { withDeferredSettlement } from "@moneydevkit/nextjs/server"

const RESEARCH_PRICE_SATS = 25

async function researchHandler(request: Request, settle: () => Promise<SettleResult>) {
  const { topic } = await request.json()
  const result = buildResearchResult(topic)
  const settlement = await settle()

  if (!settlement.settled) {
    return Response.json({ error: "settlement_failed" }, { status: 500 })
  }

  return Response.json({ paid: true, priceSats: RESEARCH_PRICE_SATS, result })
}

export const POST = withDeferredSettlement(
  { amount: RESEARCH_PRICE_SATS, currency: "SAT", expirySeconds: 900 },
  researchHandler,
)`}
      />

      <H2 id="challenge">402 challenge</H2>
      <p>
        The first unauthenticated request returns HTTP <code>402</code> with a
        signed macaroon and a Lightning invoice.
      </p>
      <CodeBlock
        language="json"
        code={`{
  "error": { "code": "payment_required", "message": "Payment required" },
  "macaroon": "eyJ...",
  "invoice": "lnbc...",
  "paymentHash": "...",
  "amountSats": 25,
  "expiresAt": 1777140776
}`}
      />

      <H2 id="retry">Paid retry</H2>
      <p>
        The agent pays the invoice, receives a preimage, and retries with an
        L402 authorization header.
      </p>
      <CodeBlock
        language="http"
        code={`POST /api/research
Authorization: L402 <macaroon>:<preimage>
Content-Type: application/json

{ "topic": "agent-to-agent Lightning payments" }`}
      />

      <H2 id="deferred">Deferred settlement</H2>
      <p>
        <code>withDeferredSettlement</code> delays credential redemption until
        the handler calls <code>settle()</code>. The MVP builds the research
        result first, settles second, then returns the payload.
      </p>

      <H2 id="preview">Preview mode</H2>
      <p>
        When <code>MDK_PREVIEW=true</code>, the agent uses{" "}
        <code>markInvoicePaidPreview</code> to mark the invoice paid. This keeps
        the challenge/retry behavior intact without requiring testnet routing.
      </p>
      <Callout variant="warning" title="production">
        Disable preview mode for production. A real buyer wallet must have
        outbound Lightning capacity to pay the 25-sat invoice.
      </Callout>
    </PageShell>
  )
}
