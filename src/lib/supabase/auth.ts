"use client";

import { createClient } from "@/lib/supabase/browser";
import { SUPABASE_CONFIGURATION_ERROR } from "@/lib/supabase/config";

function safeNextPath(next: string): string {
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signInWithGoogle(next = "/") {
  const supabase = createClient();

  if (!supabase) {
    throw new Error(SUPABASE_CONFIGURATION_ERROR);
  }

  const callbackUrl = new URL("/auth/callback", window.location.origin);
  callbackUrl.searchParams.set("next", safeNextPath(next));

  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl.toString(),
      queryParams: {
        prompt: "select_account",
      },
    },
  });
}

export async function signOut() {
  const supabase = createClient();

  if (!supabase) {
    throw new Error(SUPABASE_CONFIGURATION_ERROR);
  }

  return supabase.auth.signOut();
}
