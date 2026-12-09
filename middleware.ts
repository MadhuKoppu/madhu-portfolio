import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";

export async function middleware(request: NextRequest) {
  if (!env.NEXTAUTH_SECRET || !env.GITHUB_ID || !env.GITHUB_SECRET) {
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }

  const token = await getToken({
    req: request,
    secret: env.NEXTAUTH_SECRET,
  });
  if (!token) {
    const signIn = new URL("/api/auth/signin", request.url);
    signIn.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }

  if (
    typeof token.githubLogin !== "string" ||
    token.githubLogin.toLowerCase() !== env.ADMIN_GITHUB_LOGIN.toLowerCase()
  ) {
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
