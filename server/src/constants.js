export const PORT = process.env.PORT || 4000;
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5174";
export const IS_PRODUCTION = process.env.NODE_ENV === "production";

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_OAUTH_SCOPE = "openid email profile";

export const SESSION_COOKIE = "faceflip_session";
export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const SESSION_JWT_EXPIRY = "30d";

export const OAUTH_STATE_COOKIE = "faceflip_oauth_state";
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;
export const OAUTH_CALLBACK_PATH = "/auth/google/callback";

export const CLIENT_AUTH_PATH = "/auth";
export const CLIENT_AUTH_CALLBACK_PATH = "/auth/callback";

export const GENDER_VALUES = {
  male: "MALE",
  female: "FEMALE",
  random: "RANDOM",
};

export const PREMIUM_PLANS = {
  week: { code: "WEEK", days: 7, amountPaise: 4900 },
  month: { code: "MONTH", days: 30, amountPaise: 14900 },
};

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";
export const RAZORPAY_CURRENCY = "INR";
export const RAZORPAY_REQUEST_TIMEOUT_MS = 10_000;
export const RAZORPAY_ORDER_PAID_EVENT = "order.paid";
export const RAZORPAY_SIGNATURE_HEADER = "x-razorpay-signature";

export const PAYMENT_STATUS = {
  created: "CREATED",
  paid: "PAID",
};

export const SERVER_ERROR = "Something went wrong.";
export const TOO_MANY_REQUESTS = "Too many requests. Please slow down.";

export const GENDERS = ["male", "female", "other"];
export const DEFAULT_GENDER = "other";
export const ANY_GENDER = "any";
export const FILTERABLE_GENDERS = ["male", "female"];

export const MEDIA_KINDS = ["audio", "video"];
export const SDP_TYPES = { offer: "offer", answer: "answer" };

export const MAX_CHAT_LENGTH = 500;
export const MAX_REPORT_DETAILS_LENGTH = 1000;
export const MAX_SDP_LENGTH = 20_000;
export const MAX_ICE_CANDIDATE_LENGTH = 1_000;
export const MAX_SOCKET_PAYLOAD_BYTES = 64 * 1024;
export const SOCKET_PING_INTERVAL_MS = 10_000;
export const SOCKET_PING_TIMEOUT_MS = 30_000;

export const REPORT_REASONS = {
  spam: "SPAM",
  inappropriate: "INAPPROPRIATE",
  harassment: "HARASSMENT",
  underage: "UNDERAGE",
  other: "OTHER",
};

export const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];

export const USER_ROOM_PREFIX = "user:";
export const CALL_ROLES = ["initiator", "responder"];

export const SOCKET_RATE_LIMITS = {
  "match:find": { max: 20, windowMs: 10_000 },
  "match:skip": { max: 20, windowMs: 10_000 },
  "rtc:offer": { max: 10, windowMs: 10_000 },
  "rtc:answer": { max: 10, windowMs: 10_000 },
  "rtc:ice-candidate": { max: 100, windowMs: 10_000 },
  "rtc:media-toggle": { max: 20, windowMs: 10_000 },
  "chat:message": { max: 10, windowMs: 10_000 },
  "chat:typing": { max: 30, windowMs: 10_000 },
  "user:report": { max: 3, windowMs: 60_000 },
  "user:block-and-skip": { max: 5, windowMs: 60_000 },
};

export const ACCOUNT_RATE_LIMIT = { max: 30, windowMs: 60_000 };

export const STATS_INTERVAL_MS = 30_000;

export const MATCH_END_REASONS = {
  partnerLeft: "partner-left",
  partnerSkipped: "partner-skipped",
  partnerDisconnected: "partner-disconnected",
  blocked: "blocked",
};

export const AUTH_ERRORS = {
  notSignedIn: "Not signed in.",
  invalidGender: "Invalid gender.",
  invalidGenderPref: "Invalid match preference.",
  nothingToUpdate: "Nothing to update.",
  premiumRequired: "Gender matching is a premium feature.",
  invalidPlan: "Invalid plan.",
  paymentsUnavailable: "Payments are temporarily unavailable.",
  invalidPayment: "Payment could not be verified.",
  paymentNotFound: "Payment not found.",
};
