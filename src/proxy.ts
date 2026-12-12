import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";

/**
 * Guards every /admin route. Signing in to github.com is not enough on its own:
 * the visitor must complete the site's own GitHub OAuth flow so Auth.js can
 * issue a session cookie for this domain, and the GitHub login on that session
 * must equal ADMIN_GITHUB_LOGIN.
 */
export async function proxy(request: NextRequest) {
  const missing = [
    !env.NEXTAUTH_SECRET && "NEXTAUTH_SECRET",
    !env.GITHUB_ID && "GITHUB_ID",
    !env.GITHUB_SECRET && "GITHUB_SECRET",
  ].filter(Boolean);
  if (missing.length > 0) {
    console.warn(
      JSON.stringify({
        event: "admin_auth_not_configured",
        missing: missing.join(","),
      }),
    );
    if (env.NODE_ENV !== "production") {
      return new NextResponse(
        `Admin is disabled because these environment variables are not set: ${missing.join(", ")}.\n` +
          "Add them to .env.local (see .env.example and README → Admin editor), then restart `npm run dev`.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
      );
    }
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }

  const token = await getToken({
    req: request,
    secret: env.NEXTAUTH_SECRET,
  });
  if (!token) {
    const signIn = new URL("/api/auth/signin", request.url);
    signIn.searchParams.set(
      "callbackUrl",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(signIn);
  }

  if (
    typeof token.githubLogin !== "string" ||
    token.githubLogin.toLowerCase() !== env.ADMIN_GITHUB_LOGIN.toLowerCase()
  ) {
    console.warn(JSON.stringify({ event: "admin_login_rejected" }));
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
