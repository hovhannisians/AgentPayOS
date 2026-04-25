export function getSupabaseBrowserConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getMissingSupabaseBrowserEnv() {
  const missing: string[] = [];
  const { url, anonKey } = getSupabaseBrowserConfig();

  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!anonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  return missing;
}

export function assertSupabaseBrowserConfig() {
  const missing = getMissingSupabaseBrowserEnv();

  if (missing.length > 0) {
    throw new Error(`Missing Supabase env: ${missing.join(", ")}`);
  }

  const { url, anonKey } = getSupabaseBrowserConfig();

  return {
    url: url as string,
    anonKey: anonKey as string,
  };
}
