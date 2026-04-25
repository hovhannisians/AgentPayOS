"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const supabase = createSupabaseBrowserClient();
    const redirectTo = searchParams.get("next") ?? "/dashboard";
    const authResult =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    if (authResult.error) {
      setMessage(authResult.error.message);
      setIsLoading(false);
      return;
    }

    if (mode === "signup" && !authResult.data.session) {
      setMessage("Check your email to confirm your account, then sign in.");
      setIsLoading(false);
      return;
    }

    window.location.href = redirectTo;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="email" className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          className="mt-2 h-11 w-full border border-border bg-[#070707] px-3 text-sm outline-none transition-colors focus:border-lightning"
        />
      </div>

      <div>
        <label htmlFor="password" className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
          className="mt-2 h-11 w-full border border-border bg-[#070707] px-3 text-sm outline-none transition-colors focus:border-lightning"
        />
      </div>

      {message ? (
        <div className="border border-border bg-card p-3 text-xs text-muted-foreground">
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex h-11 w-full items-center justify-center gap-3 bg-lightning px-5 text-sm font-medium text-background transition-colors hover:bg-[var(--lightning-glow)] disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground"
      >
        <span aria-hidden="true">⚡</span>
        {isLoading ? "working..." : mode === "signin" ? "Sign in" : "Create account"}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode(mode === "signin" ? "signup" : "signin");
          setMessage(null);
        }}
        className="w-full text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {mode === "signin"
          ? "Need an account? Create one"
          : "Already have an account? Sign in"}
      </button>
    </form>
  );
}
