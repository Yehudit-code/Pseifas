import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseKey, getSupabaseUrl } from "@/lib/supabase/env";
import type { Database } from "@/types/database.types";

const PUBLIC_PATHS = ["/login", "/register", "/auth/callback"];

type PendingCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isAuthPage(pathname: string) {
  return pathname === "/login" || pathname === "/register";
}

function rememberCookie(pending: PendingCookie[], cookie: PendingCookie) {
  const index = pending.findIndex((item) => item.name === cookie.name);
  if (index >= 0) {
    pending[index] = cookie;
    return;
  }
  pending.push(cookie);
}

function applySession(
  response: NextResponse,
  cookies: PendingCookie[],
  headers: Record<string, string>,
) {
  cookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const pendingCookies: PendingCookie[] = [];
  const pendingHeaders: Record<string, string> = {};

  const supabase = createServerClient<Database>(getSupabaseUrl(), getSupabaseKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach((cookie) => {
          rememberCookie(pendingCookies, cookie);
          request.cookies.set(cookie.name, cookie.value);
        });
        Object.assign(pendingHeaders, headers);
        supabaseResponse = NextResponse.next({ request });
        applySession(supabaseResponse, pendingCookies, pendingHeaders);
      },
    },
  });

  let isAuthenticated = false;

  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error) {
      console.error("Supabase session check failed:", error.message);
    }
    isAuthenticated = Boolean(data?.claims);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Supabase session check failed:", message);
  }

  const { pathname } = request.nextUrl;

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return applySession(NextResponse.redirect(url), pendingCookies, pendingHeaders);
  }

  if (isAuthenticated && isAuthPage(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return applySession(NextResponse.redirect(url), pendingCookies, pendingHeaders);
  }

  return supabaseResponse;
}
