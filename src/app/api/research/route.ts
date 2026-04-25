import { withDeferredSettlement } from "@moneydevkit/nextjs/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const RESEARCH_PRICE_SATS = 25;

type ResearchRequest = {
  topic?: string;
};

type ResearchResult = {
  service: "paid-ai-research";
  topic: string;
  summary: string;
  keyFindings: string[];
  recommendedActions: string[];
  confidence: "medium";
  generatedAt: string;
};

function getTopic(body: ResearchRequest) {
  const topic = body.topic?.trim();

  if (!topic) {
    throw new Error("topic is required.");
  }

  if (topic.length > 160) {
    throw new Error("topic must be 160 characters or fewer.");
  }

  return topic;
}

function buildResearchResult(topic: string): ResearchResult {
  return {
    service: "paid-ai-research",
    topic,
    summary: `${topic} is best evaluated by comparing buyer demand, delivery speed, and payment friction. For an agent marketplace MVP, the highest-value angle is a narrow service with a clear input, fast output, and automatic settlement.`,
    keyFindings: [
      "A paid agent service needs an objective deliverable so payment can unlock a concrete result.",
      "Lightning/L402 works well for small API calls because the invoice and credential can travel with the HTTP request flow.",
      "The strongest MVP services are deterministic enough to test, but valuable enough to justify a small sat-denominated price.",
    ],
    recommendedActions: [
      "Start with one fixed-price research endpoint before adding a broader service catalog.",
      "Log the invoice, payment proof, retry, and delivered result as first-class agent events.",
      "Keep the response schema stable so buying agents can consume the paid result programmatically.",
    ],
    confidence: "medium",
    generatedAt: new Date().toISOString(),
  };
}

async function researchHandler(
  request: Request,
  settle: () => Promise<{ settled: true } | { settled: false; error: string }>,
) {
  let body: ResearchRequest;

  try {
    body = (await request.json()) as ResearchRequest;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const topic = getTopic(body);
    const result = buildResearchResult(topic);
    const settlement = await settle();

    if (!settlement.settled) {
      return Response.json(
        { error: "settlement_failed", detail: settlement.error },
        { status: 500 },
      );
    }

    return Response.json({
      paid: true,
      priceSats: RESEARCH_PRICE_SATS,
      result,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "research_failed" },
      { status: 400 },
    );
  }
}

export const POST = withDeferredSettlement(
  {
    amount: RESEARCH_PRICE_SATS,
    currency: "SAT",
    expirySeconds: 15 * 60,
  },
  researchHandler,
);
