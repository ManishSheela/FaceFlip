import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import {
  AUTH_ERRORS,
  GOOGLE_AUTH_URL,
  GOOGLE_OAUTH_SCOPE,
  GOOGLE_TOKEN_URL,
  IS_PRODUCTION,
  OAUTH_CALLBACK_PATH,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE_MS,
  SESSION_COOKIE,
  SESSION_JWT_EXPIRY,
  SESSION_MAX_AGE_MS,
} from "./constants.js";

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: IS_PRODUCTION ? "none" : "lax",
  secure: IS_PRODUCTION,
};

const oauthStateCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: IS_PRODUCTION,
  path: OAUTH_CALLBACK_PATH,
};

export function startGoogleSignIn(res) {
  const state = randomBytes(16).toString("hex");
  res.cookie(OAUTH_STATE_COOKIE, state, {
    ...oauthStateCookieOptions,
    maxAge: OAUTH_STATE_MAX_AGE_MS,
  });

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: GOOGLE_OAUTH_SCOPE,
    state,
  });
  return `${GOOGLE_AUTH_URL}?${params}`;
}

export function consumeOAuthState(req, res) {
  const expected = req.cookies?.[OAUTH_STATE_COOKIE];
  res.clearCookie(OAUTH_STATE_COOKIE, oauthStateCookieOptions);
  return typeof expected === "string" && req.query.state === expected;
}

export async function exchangeCodeForProfile(code) {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed with status ${res.status}.`);

  const { id_token } = await res.json();
  const claims = jwt.decode(id_token);
  if (!claims?.sub) throw new Error("Google returned an unreadable ID token.");
  if (claims.email_verified !== true) throw new Error("Google email is not verified.");

  return {
    googleId: claims.sub,
    name: claims.name ?? "",
    email: claims.email,
    picture: claims.picture ?? null,
  };
}

export function setSessionCookie(res, userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: SESSION_JWT_EXPIRY,
  });
  res.cookie(SESSION_COOKIE, token, {
    ...sessionCookieOptions,
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
}

export function requireSession(req, res, next) {
  const userId = verifySessionToken(req.cookies?.[SESSION_COOKIE]);
  if (!userId) return res.status(401).json({ error: AUTH_ERRORS.notSignedIn });
  req.userId = userId;
  next();
}

export function getSessionUserIdFromCookieHeader(header) {
  if (typeof header !== "string" || header.length === 0) return null;

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;

    if (part.slice(0, separator).trim() !== SESSION_COOKIE) continue;
    return verifySessionToken(decodeURIComponent(part.slice(separator + 1)));
  }
  return null;
}

function verifySessionToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }).sub;
  } catch {
    return null;
  }
}
