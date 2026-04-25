# AgentPay OS

AgentPay OS is a hackathon MVP for an AI Agent Economy: autonomous agents can request paid services, receive an L402 Lightning invoice, pay programmatically through MoneyDevKit, retry with proof, and unlock the result.

The app includes a marketing site, Supabase-authenticated dashboard, paid research API, agent payment loop, run history, and API key management.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
- Supabase Auth + Postgres
- MoneyDevKit (`@moneydevkit/nextjs`, `@moneydevkit/core`)
- L402-style pay-per-call API gating

## Core Flow

```text
User signs in with Supabase
  -> Dashboard calls POST /api/dashboard/run
  -> Buyer agent calls POST /api/research
  -> Paid API returns HTTP 402 with { macaroon, invoice, paymentHash }
  -> Agent pays invoice or uses MDK preview mode
  -> Agent retries with Authorization: L402 <macaroon>:<preimage>
  -> Research result returns and is stored in Supabase
```

## Main Routes

- `/` - landing page
- `/login` - Supabase sign in/sign up
- `/dashboard` - protected app dashboard
- `/docs` - project docs
- `/api/research` - L402-protected paid research service
- `/api/dashboard/run` - authenticated agent runner
- `/api/dashboard/api-keys` - dashboard API key management
- `/api/mdk` - MoneyDevKit unified route/webhook handler

## Getting Started

Install dependencies:

```bash
pnpm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

MDK_ACCESS_TOKEN=...
MDK_MNEMONIC="seller wallet mnemonic"

MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"

MDK_PREVIEW=true
NEXT_PUBLIC_MDK_PREVIEW=true
```

Run the app:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Supabase Setup

Run the SQL in `supabase/schema.sql` from the Supabase SQL editor. It creates:

- `profiles`
- `agent_runs`
- `payment_events`
- `research_results`
- `api_keys`

`SUPABASE_SERVICE_ROLE_KEY` is required for server-side inserts and API key creation. Without it, auth can still work, but dashboard persistence is disabled.

## MoneyDevKit Setup

Create MDK credentials:

```bash
npx @moneydevkit/create
```

Use one wallet as the seller/merchant:

```env
MDK_ACCESS_TOKEN=...
MDK_MNEMONIC="seller wallet mnemonic"
```

Use a separate buyer wallet for the autonomous agent:

```env
MDK_AGENT_ACCESS_TOKEN=...
MDK_AGENT_MNEMONIC="buyer wallet mnemonic"
```

For real Lightning payments, the buyer wallet needs outbound capacity. For local hackathon demos, use preview mode:

```env
MDK_PREVIEW=true
NEXT_PUBLIC_MDK_PREVIEW=true
```

Preview mode still exercises the L402 challenge/retry flow, but marks the invoice paid through MDK preview APIs so testnet routing does not block the demo.

## API Keys

Dashboard API keys are generated once, stored only as SHA-256 hashes, and can be revoked from the dashboard. They are intended for future service/API access control.

## Verify

```bash
npm run lint
npm run build
```

## Security Notes

- Never commit `.env`, `.env.local`, wallet mnemonics, service role keys, or MDK access tokens.
- Rotate any mnemonic or token exposed in screenshots, logs, or chat.
- Disable `MDK_PREVIEW` before production.
