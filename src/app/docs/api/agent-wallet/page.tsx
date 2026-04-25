import { PageShell, H2 } from "@/components/docs/page-shell"
import { Callout } from "@/components/docs/callout"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "env", title: "Environment" },
  { id: "payment", title: "Payment path" },
  { id: "capacity", title: "Capacity" },
  { id: "preview", title: "Preview fallback" },
]

export default function AgentWalletPage() {
  return (
    <PageShell
      section="api_reference"
      title="Buyer wallet"
      description="The MVP buyer agent uses MDK_AGENT_* credentials to pay L402 invoices returned by the paid research API."
      toc={toc}
      pathname="/docs/api/agent-wallet"
    >
      <H2 id="env">Environment</H2>
      <CodeBlock
        language="bash"
        filename=".env.local"
        code={`MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"`}
      />
      <p>
        The buyer wallet is intentionally separate from the seller wallet. The
        seller credentials are <code>MDK_ACCESS_TOKEN</code> and{" "}
        <code>MDK_MNEMONIC</code>; the buyer credentials are{" "}
        <code>MDK_AGENT_ACCESS_TOKEN</code> and <code>MDK_AGENT_MNEMONIC</code>.
      </p>

      <H2 id="payment">Payment path</H2>
      <CodeBlock
        language="ts"
        filename="src/lib/agent/research-agent.ts"
        code={`const challenge = await postResearch(researchUrl, topic)
const { macaroon, invoice } = await challenge.json()

const payment = isMdkPreviewMode()
  ? await payInvoicePreview({ paymentHash, amountSats })
  : payInvoice({ invoice, wallet: "agent" })

return postResearch(
  researchUrl,
  topic,
  createL402Authorization(macaroon, payment.preimage),
)`}
      />

      <H2 id="capacity">Capacity</H2>
      <p>
        Real Lightning payment requires outbound capacity. If the buyer wallet
        is empty, the app reports:
      </p>
      <CodeBlock
        language="text"
        code={`insufficient outbound capacity: required 25000msat, available 0msat`}
      />

      <H2 id="preview">Preview fallback</H2>
      <p>
        For local demos, keep <code>MDK_PREVIEW=true</code>. Preview mode marks
        the invoice paid through MDK preview APIs so the full UI and API flow
        completes even when signet returns <code>no_route</code>.
      </p>
      <Callout variant="warning" title="secret_handling">
        Mnemonics control funds. Keep them in environment variables only and
        rotate any values exposed in logs, screenshots, or chat.
      </Callout>
    </PageShell>
  )
}
