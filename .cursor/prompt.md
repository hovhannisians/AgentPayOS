You are a senior full-stack engineer and systems architect.

Your task is to build a production-grade MVP for an “AI Agent Economy” platform where autonomous agents can PAY and GET PAID using the Lightning Network.

This is NOT a demo. This must be a working end-to-end system where:
1. An agent requests a service
2. The service requires payment (via Lightning / L402)
3. Payment is executed programmatically
4. The service is delivered after payment
5. The full flow is observable in the UI

----------------------------------------
CORE PRODUCT CONCEPT
----------------------------------------

Build a platform where:

- Agents can SELL services (e.g. data retrieval, summarization, code generation)
- Agents can BUY services from other agents
- Payments happen instantly using Lightning Network
- Services are protected by a paywall (L402 or equivalent)

At least ONE concrete monetizable service must exist.

Example MVP:
- “Paid AI Research API”
- Agent requests research → pays → gets structured result

----------------------------------------
TECH STACK (STRICT)
----------------------------------------

- Next.js (App Router)
- TypeScript
- Vercel-compatible architecture
- Serverless API routes
- MoneyDevKit (MDK) for Lightning payments
- L402-style paywall (or equivalent payment gating)
- Minimal UI (Tailwind)

----------------------------------------
SYSTEM ARCHITECTURE
----------------------------------------

Design the system with these components:

1. FRONTEND
   - Dashboard UI
   - Input: user triggers agent task
   - Display:
     - agent actions
     - payment events
     - results

2. AGENT ENGINE
   - Simple autonomous loop:
     - decide → request service → handle payment → continue
   - Can be prompt-based (LLM-driven)

3. PAYMENT LAYER
   - Lightning wallet integration (MDK or Alby)
   - Generate invoices
   - Pay invoices programmatically
   - Verify payment before unlocking service

4. PAID SERVICE API
   - Example: /api/research
   - Requires payment before returning response
   - Uses L402 or custom middleware:
     IF unpaid → return invoice
     IF paid → return result

5. SERVICE MARKET LOGIC (simple)
   - Hardcode 1–2 services for MVP
   - Each service has:
     - price (sats)
     - endpoint
     - description

----------------------------------------
KEY FLOW (MUST IMPLEMENT)
----------------------------------------

1. User clicks "Run Agent Task"
2. Agent decides it needs external data
3. Agent calls paid API
4. API responds with Lightning invoice
5. Agent pays invoice automatically
6. API verifies payment
7. API returns result
8. Agent continues and displays output

This flow must be fully functional.

----------------------------------------
IMPLEMENTATION PLAN (FOLLOW STEP BY STEP)
----------------------------------------

Step 1:
Initialize Next.js project with TypeScript + Tailwind

Step 2:
Set up MoneyDevKit or Lightning wallet integration

Step 3:
Create payment utility:
- createInvoice()
- payInvoice()
- verifyPayment()

Step 4:
Build paid API route:
- /api/research
- returns invoice if unpaid
- returns data if paid

Step 5:
Build agent loop:
- simple decision system
- calls API
- detects invoice
- triggers payment
- retries request

Step 6:
Frontend dashboard:
- button to run agent
- live logs (steps, payments, results)

Step 7:
Polish:
- error handling
- loading states
- clean structure

----------------------------------------
CONSTRAINTS
----------------------------------------

- Do NOT mock payments — must simulate real Lightning flow (testnet or minimal real sats)
- Do NOT over-engineer (no microservices)
- Do NOT build auth system
- Focus on working economic loop

----------------------------------------
SUCCESS CRITERIA
----------------------------------------

The app is successful if:
- An agent can autonomously pay for a service
- The payment unlocks the API
- The result is returned and displayed
- The full loop works without manual intervention

----------------------------------------
OUTPUT FORMAT
----------------------------------------

Work incrementally.

At each step:
1. Explain what you're building
2. Generate the code
3. Show file structure
4. Keep code clean and minimal

Start with Step 1.