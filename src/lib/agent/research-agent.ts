import {
  createL402Authorization,
  getPaymentEnvironmentStatus,
  isMdkPreviewMode,
  payInvoice,
  payInvoicePreview,
} from "@/lib/payments";

type L402Challenge = {
  macaroon?: string;
  invoice?: string;
  paymentHash?: string;
  amountSats?: number;
  expiresAt?: number;
};

export type AgentEventType =
  | "decision"
  | "service_request"
  | "payment_required"
  | "payment_sent"
  | "service_retry"
  | "service_delivered"
  | "error";

export type AgentEvent = {
  type: AgentEventType;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
};

export type AgentRunInput = {
  topic: string;
  origin: string;
};

export type AgentRunResult = {
  ok: boolean;
  topic: string;
  events: AgentEvent[];
  result?: unknown;
};

function event(
  type: AgentEventType,
  message: string,
  data?: Record<string, unknown>,
): AgentEvent {
  return {
    type,
    message,
    timestamp: new Date().toISOString(),
    data,
  };
}

function getResearchUrl(origin: string) {
  return new URL("/api/research", origin);
}

async function postResearch(
  url: URL,
  topic: string,
  authorization?: string,
) {
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify({ topic }),
    cache: "no-store",
  });
}

async function parseJson(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function parseChallenge(payload: unknown): Required<Pick<L402Challenge, "macaroon" | "invoice">> &
  L402Challenge {
  if (!payload || typeof payload !== "object") {
    throw new Error("Paid service returned an invalid payment challenge.");
  }

  const challenge = payload as L402Challenge;

  if (!challenge.macaroon || !challenge.invoice) {
    throw new Error("Paid service did not return an L402 macaroon and invoice.");
  }

  return {
    ...challenge,
    macaroon: challenge.macaroon,
    invoice: challenge.invoice,
  };
}

export async function runResearchAgent({
  topic,
  origin,
}: AgentRunInput): Promise<AgentRunResult> {
  const events: AgentEvent[] = [];
  const cleanTopic = topic.trim();

  if (!cleanTopic) {
    return {
      ok: false,
      topic,
      events: [
        event("error", "Agent task requires a research topic.", {
          code: "missing_topic",
        }),
      ],
    };
  }

  const researchUrl = getResearchUrl(origin);
  const paymentEnvironment = getPaymentEnvironmentStatus();

  events.push(
    event("decision", "Agent decided external paid research is required.", {
      topic: cleanTopic,
      service: "paid-ai-research",
    }),
  );

  if (!paymentEnvironment.merchantReady || !paymentEnvironment.agentReady) {
    events.push(
      event("error", "MoneyDevKit credentials are not configured.", {
        missing: paymentEnvironment.missing,
        required:
          "Create .env.local with seller MDK_ACCESS_TOKEN/MDK_MNEMONIC and a separate funded buyer wallet in MDK_AGENT_ACCESS_TOKEN/MDK_AGENT_MNEMONIC.",
      }),
    );

    return {
      ok: false,
      topic: cleanTopic,
      events,
    };
  }

  events.push(
    event("service_request", "Agent requested the paid research API."),
  );

  const challengeResponse = await postResearch(researchUrl, cleanTopic);
  const challengePayload = await parseJson(challengeResponse);

  if (challengeResponse.status !== 402) {
    if (challengeResponse.ok) {
      events.push(
        event("service_delivered", "Research service returned without payment.", {
          status: challengeResponse.status,
        }),
      );

      return {
        ok: true,
        topic: cleanTopic,
        events,
        result: challengePayload,
      };
    }

    events.push(
      event("error", "Research service failed before issuing a payment challenge.", {
        status: challengeResponse.status,
        response: challengePayload,
      }),
    );

    return {
      ok: false,
      topic: cleanTopic,
      events,
      result: challengePayload,
    };
  }

  let challenge: ReturnType<typeof parseChallenge>;

  try {
    challenge = parseChallenge(challengePayload);
  } catch (error) {
    events.push(
      event("error", "Agent could not understand the L402 payment challenge.", {
        error: error instanceof Error ? error.message : "invalid_challenge",
        response: challengePayload,
      }),
    );

    return {
      ok: false,
      topic: cleanTopic,
      events,
      result: challengePayload,
    };
  }

  events.push(
    event("payment_required", "Paid API returned an L402 Lightning invoice.", {
      paymentHash: challenge.paymentHash,
      amountSats: challenge.amountSats,
      expiresAt: challenge.expiresAt,
    }),
  );

  let payment: ReturnType<typeof payInvoice>;

  try {
    payment = isMdkPreviewMode()
      ? await payInvoicePreview({
          paymentHash: challenge.paymentHash ?? "",
          amountSats: challenge.amountSats ?? 25,
        })
      : payInvoice({ invoice: challenge.invoice, wallet: "agent" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "payment_failed";

    events.push(
      event("error", "Agent failed to pay the Lightning invoice.", {
        error: message,
        paymentHash: challenge.paymentHash,
        fix: message.includes("insufficient outbound capacity")
          ? "Fund the buyer wallet configured by MDK_AGENT_* or use a buyer wallet with outbound Lightning capacity."
          : undefined,
      }),
    );

    return {
      ok: false,
      topic: cleanTopic,
      events,
    };
  }

  events.push(
    event("payment_sent", "Agent paid the Lightning invoice programmatically.", {
      paymentId: payment.paymentId,
      paymentHash: payment.paymentHash,
      preview: payment.preview,
    }),
  );

  const authorization = createL402Authorization(
    challenge.macaroon,
    payment.preimage,
  );

  events.push(
    event("service_retry", "Agent retried the paid API with L402 payment proof."),
  );

  const paidResponse = await postResearch(researchUrl, cleanTopic, authorization);
  const paidPayload = await parseJson(paidResponse);

  if (!paidResponse.ok) {
    events.push(
      event("error", "Paid research retry failed.", {
        status: paidResponse.status,
        response: paidPayload,
      }),
    );

    return {
      ok: false,
      topic: cleanTopic,
      events,
      result: paidPayload,
    };
  }

  events.push(
    event("service_delivered", "Paid research result delivered after payment.", {
      status: paidResponse.status,
    }),
  );

  return {
    ok: true,
    topic: cleanTopic,
    events,
    result: paidPayload,
  };
}
