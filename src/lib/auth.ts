import crypto from "node:crypto";
import { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "blindspot_session";
export const OAUTH_STATE_COOKIE_NAME = "blindspot_oauth_state";
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  exp: number;
}

interface OAuthStatePayload {
  state: string;
  next: string;
  exp: number;
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

function getSigningKey(): Buffer {
  const raw =
    process.env.AUTH_SESSION_SECRET?.trim() ||
    process.env.GOOGLE_CLIENT_SECRET?.trim() ||
    "";
  if (!raw) {
    throw new Error("AUTH_SESSION_SECRET or GOOGLE_CLIENT_SECRET is not set.");
  }
  return crypto.createHash("sha256").update(raw).digest();
}

function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyPayload<T extends { exp?: number }>(token: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getSigningKey())
      .update(encoded)
      .digest();
    const actualSig = Buffer.from(sig, "base64url");

    if (
      actualSig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(actualSig, expectedSig)
    ) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;

    if (typeof parsed.exp !== "number" || parsed.exp <= Date.now()) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(
  user: Omit<SessionUser, "exp">
): string {
  return signPayload({
    ...user,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
  });
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parsed = verifyPayload<SessionUser>(token);
  if (!parsed || !parsed.sub || !parsed.email) return null;
  return parsed;
}

export function getSessionFromRequest(request: NextRequest): SessionUser | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function createOAuthStateToken(nextPath: string): {
  state: string;
  cookieValue: string;
} {
  const state = crypto.randomBytes(24).toString("hex");
  const safeNext = sanitizeNextPath(nextPath);
  const payload: OAuthStatePayload = {
    state,
    next: safeNext,
    exp: Date.now() + 1000 * 60 * 10, // 10 minutes
  };
  return { state, cookieValue: signPayload(payload) };
}

export function verifyOAuthStateToken(
  token: string | undefined
): OAuthStatePayload | null {
  if (!token) return null;
  const parsed = verifyPayload<OAuthStatePayload>(token);
  if (!parsed || !parsed.state) return null;
  return parsed;
}

export function sanitizeNextPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  return trimmed;
}

export function getRequestOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}
