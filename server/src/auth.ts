import { randomBytes } from "node:crypto";
import type { CookieOptions, NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import {
  CLIENT_ORIGIN,
  COOKIE_DOMAIN,
  ERRORS,
  GOOGLE_AUTH_URL,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI,
  GOOGLE_SCOPE,
  GOOGLE_TOKEN_URL,
  IS_PRODUCTION,
  JWT_SECRET,
  LOGIN_PATH,
  OAUTH_CALLBACK_PATH,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE_MS,
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
} from "./config.ts";

const sessionCookie: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: IS_PRODUCTION,
  path: "/",
  domain: COOKIE_DOMAIN,
};

const stateCookie: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: IS_PRODUCTION,
  path: OAUTH_CALLBACK_PATH,
};

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
}

export function isGoogleConfigured(): boolean {
  return Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_REDIRECT_URI);
}

export function loginErrorUrl(error: string): string {
  return `${CLIENT_ORIGIN}${LOGIN_PATH}?error=${error}`;
}

export function googleSignInUrl(res: Response): string {
  const state = randomBytes(16).toString("hex");
  res.cookie(OAUTH_STATE_COOKIE, state, {
    ...stateCookie,
    maxAge: OAUTH_STATE_MAX_AGE_MS,
  });

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: GOOGLE_SCOPE,
    state,
  });
  return `${GOOGLE_AUTH_URL}?${params}`;
}

export function consumeOAuthState(req: Request, res: Response): boolean {
  const expected = req.cookies?.[OAUTH_STATE_COOKIE];
  res.clearCookie(OAUTH_STATE_COOKIE, stateCookie);
  return typeof expected === "string" && req.query.state === expected;
}

export async function exchangeCodeForProfile(code: string): Promise<GoogleProfile> {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  if (!response.ok) {
    throw new Error(`Google token exchange failed with status ${response.status}.`);
  }

  const { id_token: idToken } = (await response.json()) as { id_token: string };
  const claims = jwt.decode(idToken);
  if (!claims || typeof claims === "string" || !claims.sub || !claims.email) {
    throw new Error("Google returned an unreadable ID token.");
  }
  if (claims.email_verified !== true) throw new Error("Google email is not verified.");

  return { googleId: claims.sub, email: claims.email, name: claims.name ?? "" };
}

export function setSessionCookie(res: Response, userId: string): void {
  const token = jwt.sign({ sub: userId }, JWT_SECRET, {
    expiresIn: Math.floor(SESSION_MAX_AGE_MS / 1000),
  });
  res.cookie(SESSION_COOKIE, token, { ...sessionCookie, maxAge: SESSION_MAX_AGE_MS });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, sessionCookie);
}

function decodeCookieValue(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function verifySessionToken(token: unknown): string | null {
  if (typeof token !== "string" || !token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    return typeof payload === "string" ? null : (payload.sub ?? null);
  } catch {
    return null;
  }
}

export function sessionUserId(req: Request): string | null {
  return verifySessionToken(req.cookies?.[SESSION_COOKIE]);
}

export function sessionUserIdFromCookieHeader(header: string | undefined): string | null {
  for (const part of header?.split(";") ?? []) {
    const separator = part.indexOf("=");
    if (separator === -1 || part.slice(0, separator).trim() !== SESSION_COOKIE) continue;
    return verifySessionToken(decodeCookieValue(part.slice(separator + 1)));
  }
  return null;
}

export function requireSession(req: Request, res: Response, next: NextFunction): void {
  const userId = sessionUserId(req);
  if (!userId) {
    res.status(401).json({ error: ERRORS.notSignedIn });
    return;
  }
  res.locals.userId = userId;
  next();
}
