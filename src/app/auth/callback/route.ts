import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function authErrorRedirect(request: NextRequest, reason: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.search = "";
  url.searchParams.set("auth_error", reason);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return authErrorRedirect(request, "missing_code");
  }

  const supabase = await createClient();

  if (!supabase) {
    return authErrorRedirect(request, "configuration_missing");
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return authErrorRedirect(request, "exchange_failed");
  }

  const destination = new URL(
    safeNextPath(request.nextUrl.searchParams.get("next")),
    request.nextUrl.origin,
  );

  const response = NextResponse.redirect(destination);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
