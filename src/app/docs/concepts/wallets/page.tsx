import { PageShell, H2 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "seller", title: "Seller wallet" },
  { id: "buyer", title: "Buyer wallet" },
  { id: "capacity", title: "Capacity" },
]

export default function WalletsConceptPage() {
  return (
    <PageShell
      section="concepts"
      title="Wallets"
      description="The MVP uses two MDK wallet roles: a seller wallet for the paid service and a buyer wallet for the autonomous agent."
      toc={toc}
      pathname="/docs/concepts/wallets"
    >
      <H2 id="seller">Seller wallet</H2>
      <p>
        The seller wallet receives payments for <code>/api/research</code>.
      </p>
      <CodeBlock
        language="bash"
        code={`MDK_ACCESS_TOKEN=...
MDK_MNEMONIC="seller wallet mnemonic"`}
      />

      <H2 id="buyer">Buyer wallet</H2>
      <p>
        The buyer wallet is used by the agent loop when it pays the L402 invoice.
      </p>
      <CodeBlock
        language="bash"
        code={`MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"`}
      />

      <H2 id="capacity">Capacity</H2>
      <p>
        For real payments, the buyer wallet must have outbound Lightning
        capacity. If not, payment fails with an insufficient capacity error. For
        local demos, use <code>MDK_PREVIEW=true</code>.
      </p>
    </PageShell>
  )
}
