import { hasLocale } from "@/data/dictionary";
import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "locale";

/** Addresses carry no language. Pages are still built once per language, and the reader's cookie picks which one they get. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const chosen = url.pathname.split("/")[1];

  // "/bn/about" switches to Bangla and moves on to "/about". The language link and links from before this change use it.
  if (hasLocale(chosen)) {
    url.pathname = url.pathname.slice(chosen.length + 1) || "/";
    const response = NextResponse.redirect(url);
    response.cookies.set(COOKIE, chosen, { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return response;
  }

  const saved = request.cookies.get(COOKIE)?.value ?? "";
  url.pathname = `/${hasLocale(saved) ? saved : "en"}${url.pathname}`;
  // One address now has two versions, so only the reader's own browser may keep a copy, and it must check it is current.
  return NextResponse.rewrite(url, { headers: { "Cache-Control": "private, no-cache" } });
}

// Everything except files, /_next, /api and /admin.
export const config = { matcher: ["/((?!_next/|api/|admin(?:/|$)|.*\\.).*)"] };
