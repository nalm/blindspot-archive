import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, isGoogleOAuthConfigured } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = getSessionFromRequest(request);
  return NextResponse.json(
    {
      user: user
        ? {
            email: user.email,
            name: user.name,
            picture: user.picture,
          }
        : null,
      oauthConfigured: isGoogleOAuthConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
