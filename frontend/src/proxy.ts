import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, localeCookie, localizedPath } from "@/i18n/config";

/** Sends addresses without a language to the saved language, otherwise the default */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  const saved = request.cookies.get(localeCookie)?.value;
  const url = request.nextUrl.clone();
  url.pathname = localizedPath(pathname, isLocale(saved) ? saved : defaultLocale);
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next's own files and anything with a file extension
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
