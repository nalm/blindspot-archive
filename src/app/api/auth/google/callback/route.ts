import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getRequestOrigin,
  isGoogleOAuthConfigured,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SEC,
  verifyOAuthStateToken,
} from "@/lib/auth";

function redirectWithError(origin: string, nextPath: string, code: string) {
  const url = new URL(nextPath || "/", origin);
  url.searchParams.set("authError", code);
  const res = NextResponse.redirect(url);
  res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
  return res;
}

export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const stateCookie = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;
  const savedState = verifyOAuthStateToken(stateCookie);
  const nextPath = savedState?.next || "/";

  if (!isGoogleOAuthConfigured()) {
    return redirectWithError(origin, nextPath, "not_configured");
  }

  const errorParam = request.nextUrl.searchParams.get("error");
  if (errorParam) {
    return redirectWithError(
      origin,
      nextPath,
      errorParam === "access_denied" ? "cancelled" : "oauth_failed"
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");

  if (!code || !returnedState || !savedState || savedState.state !== returnedState) {
    return redirectWithError(origin, nextPath, "invalid_state");
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(origin, nextPath, "token_exchange_failed");
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectWithError(origin, nextPath, "token_exchange_failed");
    }

    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      return redirectWithError(origin, nextPath, "userinfo_failed");
    }

    const profile = (await userRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email) {
      return redirectWithError(origin, nextPath, "userinfo_failed");
    }

    const sessionToken = createSessionToken({
      sub: profile.sub,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      picture: profile.picture,
    });

    const destination = new URL(nextPath, origin);
    const response = NextResponse.redirect(destination);
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: origin.startsWith("https://"),
      path: "/",
      maxAge: SESSION_MAX_AGE_SEC,
    });

    return response;
  } catch {
    return redirectWithError(origin, nextPath, "oauth_failed");
  }
}
