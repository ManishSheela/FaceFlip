import { createHmac } from "node:crypto";
import "dotenv/config";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}.`);
  return value;
}

export const PORT = Number(process.env.PORT ?? 4000);
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5174";
export const IS_PRODUCTION = process.env.NODE_ENV === "production";
export const TRUST_PROXY = process.env.TRUST_PROXY === "true";
export const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || undefined;
export const SENTRY_DSN = process.env.SENTRY_DSN ?? "";
export const RESEND_API_KEY = process.env.RESEND_API_KEY ?? "";
export const EMAIL_FROM = process.env.EMAIL_FROM ?? "newfaces <onboarding@resend.dev>";
export const DATABASE_URL = requiredEnv("DATABASE_URL");
export const JWT_SECRET = requiredEnv("JWT_SECRET");

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? "";
export const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI ?? "";
export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_SCOPE = "openid email profile";

export const SESSION_COOKIE = "newfaces_session";
export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const OAUTH_STATE_COOKIE = "newfaces_oauth_state";
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;
export const OAUTH_CALLBACK_PATH = "/auth/google/callback";

export const LOGIN_PATH = "/login";
export const AFTER_LOGIN_PATH = "/";
export const LOGIN_ERRORS = {
  unavailable: "unavailable",
  cancelled: "cancelled",
  failed: "failed",
} as const;

export const GENDERS = ["Male", "Female", "Couple"] as const;
export const SHOW_ME_OPTIONS = ["Everyone", "Women", "Men"] as const;
export const REPORT_REASONS = ["Inappropriate content", "Harassment", "Under 18"] as const;

export const MAX_CHAT_LENGTH = 500;
export const MAX_SDP_LENGTH = 20_000;
export const MAX_CANDIDATE_LENGTH = 1_000;
export const MAX_SOCKET_PAYLOAD_BYTES = 64 * 1024;

export const REMATCH_COOLDOWN_MS = 10_000;
export const QUEUE_SWEEP_INTERVAL_MS = 2_000;

// Last chat messages kept with a report so a reviewer can see what was said.
export const MAX_EVIDENCE_MESSAGES = 30;
export const EVIDENCE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
export const EVIDENCE_CLEANUP_INTERVAL_MS = 6 * 60 * 60 * 1000;

export const REPORT_BAN_THRESHOLD = 3;
export const REPORT_WINDOW_MS = 24 * 60 * 60 * 1000;
export const BAN_DURATION_MS = 24 * 60 * 60 * 1000;

// Hours of Premium given to both the inviter and the friend they bring in.
export const REFERRAL_REWARD_HOURS = 48;
export const MAX_REWARDED_REFERRALS = 10;
export const REFERRAL_COOKIE = "newfaces_ref";

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
export const RESET_PATH = "/reset-password";
export const VERIFY_PATH = "/verify-email";
export const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const VERIFY_RESEND_RATE_LIMIT = { max: 3, windowMs: 60 * 60_000 };
export const FORGOT_IP_RATE_LIMIT = { max: 10, windowMs: 60 * 60_000 };
export const FORGOT_EMAIL_RATE_LIMIT = { max: 3, windowMs: 60 * 60_000 };

export const WAITLIST_RATE_LIMIT = { max: 5, windowMs: 60_000 };
export const PRESENCE_BROADCAST_INTERVAL_MS = 5_000;

export const ACCOUNT_RATE_LIMIT = { max: 30, windowMs: 60_000 };
export const AUTH_RATE_LIMIT = { max: 10, windowMs: 60_000 };

export const MAX_EMAIL_LENGTH = 254;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SOCKET_RATE_LIMITS = {
  "match:find": { max: 20, windowMs: 10_000 },
  "match:next": { max: 20, windowMs: 10_000 },
  "rtc:signal": { max: 150, windowMs: 10_000 },
  "chat:message": { max: 10, windowMs: 10_000 },
  "user:report": { max: 3, windowMs: 60_000 },
  "friend:request": { max: 10, windowMs: 60_000 },
} as const;

export type SocketEvent = keyof typeof SOCKET_RATE_LIMITS;

export const MATCH_END_REASONS = {
  left: "left",
  disconnected: "disconnected",
} as const;

export const FRIEND_STATES = {
  sent: "sent",
  incoming: "incoming",
  friends: "friends",
} as const;

export const ERRORS = {
  server: "Something went wrong.",
  rateLimited: "Too many requests. Please slow down.",
  notSignedIn: "Not signed in.",
  invalidProfile: "Invalid profile update.",
  invalidEmail: "Enter a valid email address.",
  weakPassword: `Password needs ${MIN_PASSWORD_LENGTH}+ characters.`,
  emailTaken: "An account with this email already exists.",
  invalidVerifyLink: "This verification link is invalid or has expired.",
  invalidResetLink: "This reset link is invalid or has expired.",
  badCredentials: "Incorrect email or password.",
  premiumRequired: "This is a Premium feature.",
  invalidRequest: "Invalid request.",
  unauthorized: "Unauthorized.",
  notFound: "Not found.",
};

const TURN_CREDENTIAL_TTL_S = 24 * 60 * 60;

function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

export interface RTCIceServerConfig {
  urls: string | string[];
  username?: string;
  credential?: string;
}

const STUN_SERVERS = splitList(process.env.STUN_URLS ?? "stun:stun.l.google.com:19302");
const TURN_URLS = splitList(process.env.TURN_URL);
const TURN_SECRET = process.env.TURN_SECRET ?? "";

// With TURN_SECRET set, credentials are short-lived and derived from the secret
// shared with coturn (`use-auth-secret`), so they never need to be stored.
function turnServer(): RTCIceServerConfig | null {
  if (!TURN_URLS.length) return null;
  if (!TURN_SECRET) {
    return {
      urls: TURN_URLS,
      username: process.env.TURN_USERNAME,
      credential: process.env.TURN_CREDENTIAL,
    };
  }
  const username = String(Math.floor(Date.now() / 1000) + TURN_CREDENTIAL_TTL_S);
  const credential = createHmac("sha1", TURN_SECRET).update(username).digest("base64");
  return { urls: TURN_URLS, username, credential };
}

export function getIceServers(): RTCIceServerConfig[] {
  const servers: RTCIceServerConfig[] = STUN_SERVERS.length ? [{ urls: STUN_SERVERS }] : [];
  const turn = turnServer();
  if (turn) servers.push(turn);
  return servers;
}
