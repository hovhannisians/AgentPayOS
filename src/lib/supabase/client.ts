"use client";

import { createBrowserClient } from "@supabase/ssr";
import { assertSupabaseBrowserConfig } from "./config";

export function createSupabaseBrowserClient() {
  const { url, anonKey } = assertSupabaseBrowserConfig();

  return createBrowserClient(url, anonKey);
}
