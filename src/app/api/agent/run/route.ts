import { runResearchAgent } from "@/lib/agent";

export const runtime = "nodejs";
export const maxDuration = 60;

type AgentRunRequest = {
  topic?: string;
};

function getOrigin(request: Request) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");

  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  const url = new URL(request.url);
  return url.origin;
}

export async function POST(request: Request) {
  let body: AgentRunRequest;

  try {
    body = (await request.json()) as AgentRunRequest;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const topic = body.topic?.trim() ?? "";

  if (!topic) {
    return Response.json(
      { error: "topic is required", events: [], ok: false, topic },
      { status: 400 },
    );
  }

  try {
    const run = await runResearchAgent({
      topic,
      origin: getOrigin(request),
    });

    return Response.json(run, { status: run.ok ? 200 : 502 });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        topic,
        events: [
          {
            type: "error",
            message:
              error instanceof Error ? error.message : "Agent loop failed.",
            timestamp: new Date().toISOString(),
          },
        ],
      },
      { status: 500 },
    );
  }
}
