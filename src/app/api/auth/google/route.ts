import { NextRequest, NextResponse } from "next/server";
import {
  createOAuthStateToken,
  getRequestOrigin,
  isGoogleOAuthConfigured,
  OAUTH_STATE_COOKIE_NAME,
  sanitizeNextPath,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const nextPath = sanitizeNextPath(request.nextUrl.searchParams.get("next"));

  if (!isGoogleOAuthConfigured()) {
    const url = new URL(nextPath, origin);
    url.searchParams.set("authError", "not_configured");
    return NextResponse.redirect(url);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const redirectUri = `${origin}/api/auth/google/callback`;
  const { state, cookieValue } = createOAuthStateToken(nextPath);

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl);
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}
