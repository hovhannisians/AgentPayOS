import { getMissingSupabaseBrowserEnv } from "@/lib/supabase/config";
import { LoginForm } from "@/components/dashboard/login-form";
import { Suspense } from "react";

export default function LoginPage() {
  const missingEnv = getMissingSupabaseBrowserEnv();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-24">
        <div className="absolute inset-0 bg-grid bg-grid-fade pointer-events-none" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(247,147,26,0.18) 0%, rgba(247,147,26,0) 60%)",
          }}
          aria-hidden="true"
        />

        <div className="relative w-full max-w-md border border-border bg-background/90 p-6 backdrop-blur">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 border border-lightning/30 bg-lightning/[0.06] px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-lightning">
              <span className="block h-1.5 w-1.5 rounded-full bg-lightning pulse-dot" />
              auth
            </div>
            <h1 className="mt-5 text-3xl font-medium tracking-tight">
              Sign in to AgentPay OS
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Access the real dashboard for paid agent runs, payment traces, and
              persisted research results.
            </p>
          </div>

          {missingEnv.length > 0 ? (
            <div className="border border-destructive bg-destructive/10 p-4 text-sm">
              Missing Supabase env: {missingEnv.join(", ")}
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="border border-border bg-card p-4 text-sm text-muted-foreground">
                  Loading auth form...
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          )}
        </div>
      </section>
    </main>
  );
}
