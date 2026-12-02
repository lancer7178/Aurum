import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE } from "@/lib/workspace";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();
  const preference = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(preference) ? preference : "ar";
  const target = request.nextUrl.clone();
  target.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(target);
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
