import { redirect } from "next/navigation";
import { DashboardApp } from "@/components/dashboard/dashboard-app";
import { getMissingSupabaseBrowserEnv } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const missingEnv = getMissingSupabaseBrowserEnv();

  if (missingEnv.length > 0) {
    return (
      <main className="min-h-screen bg-background p-6 text-foreground lg:p-10">
        <section className="mx-auto max-w-2xl border border-border bg-background p-6">
          <div className="text-[10px] uppercase tracking-[0.25em] text-lightning">
            supabase_config
          </div>
          <h1 className="mt-4 text-3xl font-medium tracking-tight">
            Dashboard needs Supabase keys
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Add the missing environment variables, restart the dev server, then
            return to this page.
          </p>
          <pre className="mt-5 overflow-x-auto border border-border bg-[#070707] p-4 text-xs text-muted-foreground">
            {missingEnv.map((key) => `${key}=...`).join("\n")}
          </pre>
        </section>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: runs } = await supabase
    .from("agent_runs")
    .select(
      "id, topic, status, price_sats, created_at, research_results(summary)",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: apiKeys } = await supabase
    .from("api_keys")
    .select("id, name, prefix, last_used_at, created_at")
    .eq("user_id", user.id)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });

  return (
    <DashboardApp
      userEmail={user.email ?? "agent"}
      persistenceEnabled={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)}
      initialRuns={(runs ?? []).map((run) => ({
        id: run.id as string,
        topic: run.topic as string,
        status: run.status as string,
        priceSats: run.price_sats as number | null,
        createdAt: run.created_at as string,
        summary:
          Array.isArray(run.research_results) && run.research_results[0]
            ? (run.research_results[0].summary as string | null)
            : null,
      }))}
      initialApiKeys={(apiKeys ?? []).map((apiKey) => ({
        id: apiKey.id as string,
        name: apiKey.name as string,
        prefix: apiKey.prefix as string,
        lastUsedAt: apiKey.last_used_at as string | null,
        createdAt: apiKey.created_at as string,
      }))}
    />
  );
}
