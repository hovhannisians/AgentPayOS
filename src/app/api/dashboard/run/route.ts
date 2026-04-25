import { runResearchAgent } from "@/lib/agent";
import { getMissingSupabaseBrowserEnv } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type RunRequest = {
  topic?: string;
};

function getOrigin(request: Request) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");

  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const missingEnv = getMissingSupabaseBrowserEnv();

  if (missingEnv.length > 0) {
    return Response.json(
      { error: "missing_supabase_env", missing: missingEnv },
      { status: 500 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: RunRequest;

  try {
    body = (await request.json()) as RunRequest;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const topic = body.topic?.trim() ?? "";

  if (!topic) {
    return Response.json({ error: "topic is required" }, { status: 400 });
  }

  const run = await runResearchAgent({
    topic,
    origin: getOrigin(request),
  });

  const admin = createSupabaseAdminClient();
  let runId: string | undefined;
  let persistenceError: string | undefined;

  if (admin) {
    const { data: insertedRun, error: runError } = await admin
      .from("agent_runs")
      .insert({
        user_id: user.id,
        topic,
        status: run.ok ? "completed" : "failed",
        price_sats:
          run.result &&
          typeof run.result === "object" &&
          "priceSats" in run.result
            ? (run.result.priceSats as number)
            : null,
      })
      .select("id")
      .single();

    if (runError) {
      persistenceError = runError.message;
    } else if (insertedRun?.id) {
      runId = insertedRun.id as string;

      const events = run.events.map((event, index) => ({
        run_id: runId,
        event_index: index,
        type: event.type,
        message: event.message,
        data: event.data ?? null,
        created_at: event.timestamp,
      }));

      const { error: eventsError } = await admin
        .from("payment_events")
        .insert(events);

      if (eventsError) {
        persistenceError = eventsError.message;
      }

      const paidResult =
        run.result && typeof run.result === "object" && "result" in run.result
          ? (run.result.result as {
              summary?: string;
              keyFindings?: string[];
              recommendedActions?: string[];
            })
          : null;

      if (paidResult) {
        const { error: resultError } = await admin.from("research_results").insert({
          run_id: runId,
          summary: paidResult.summary ?? null,
          key_findings: paidResult.keyFindings ?? [],
          recommended_actions: paidResult.recommendedActions ?? [],
          payload: run.result,
        });

        if (resultError) {
          persistenceError = resultError.message;
        }
      }
    }
  }

  return Response.json(
    {
      ...run,
      runId,
      persistence: {
        enabled: Boolean(admin),
        error: persistenceError,
      },
    },
    { status: run.ok ? 200 : 502 },
  );
}
