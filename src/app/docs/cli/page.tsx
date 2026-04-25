import { PageShell, H2 } from "@/components/docs/page-shell"
import { CodeBlock } from "@/components/docs/code-block"

const toc = [
  { id: "dev", title: "Dev server" },
  { id: "mdk", title: "MDK credentials" },
  { id: "wallet", title: "Agent wallet CLI" },
  { id: "verify", title: "Verify" },
]

export default function CliPage() {
  return (
    <PageShell
      section="tooling"
      title="Local commands"
      description="Commands used by this repo for local development, MoneyDevKit credentials, buyer wallet checks, and production build verification."
      toc={toc}
      pathname="/docs/cli"
    >
      <H2 id="dev">Dev server</H2>
      <CodeBlock language="bash" code={`pnpm dev`} />

      <H2 id="mdk">MDK credentials</H2>
      <CodeBlock language="bash" code={`npx @moneydevkit/create`} />
      <p>
        This writes <code>MDK_ACCESS_TOKEN</code> and <code>MDK_MNEMONIC</code>
        for the seller/merchant wallet.
      </p>

      <H2 id="wallet">Agent wallet CLI</H2>
      <CodeBlock
        language="bash"
        code={`# Check buyer wallet balance
set -a; source .env.local; set +a
MDK_WALLET_MNEMONIC="$MDK_AGENT_MNEMONIC" npx @moneydevkit/agent-wallet@latest balance

# Generate a funding invoice if testing real Lightning capacity
MDK_WALLET_MNEMONIC="$MDK_AGENT_MNEMONIC" npx @moneydevkit/agent-wallet@latest receive 1000`}
      />

      <H2 id="verify">Verify</H2>
      <CodeBlock
        language="bash"
        code={`npm run lint
npm run build`}
      />
    </PageShell>
  )
}
