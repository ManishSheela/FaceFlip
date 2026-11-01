import { Router } from "express";
import { buildProfileUpdate, toPublicUser } from "../accounts.ts";
import {
  clearSessionCookie,
  consumeOAuthState,
  exchangeCodeForProfile,
  type GoogleProfile,
  googleSignInUrl,
  isGoogleConfigured,
  loginErrorUrl,
  requireSession,
  sessionUserId,
  setSessionCookie,
} from "../auth.ts";
import {
  ACCOUNT_RATE_LIMIT,
  AFTER_LOGIN_PATH,
  AUTH_RATE_LIMIT,
  CLIENT_ORIGIN,
  EMAIL_PATTERN,
  ERRORS,
  FORGOT_EMAIL_RATE_LIMIT,
  FORGOT_IP_RATE_LIMIT,
  IS_PRODUCTION,
  LOGIN_ERRORS,
  OAUTH_CALLBACK_PATH,
  OAUTH_STATE_MAX_AGE_MS,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  REFERRAL_COOKIE,
  REFERRAL_REWARD_HOURS,
  VERIFY_RESEND_RATE_LIMIT,
} from "../config.ts";
import { prisma } from "../db.ts";
import { hashPassword, verifyPassword } from "../passwords.ts";
import {
  consumeToken,
  createToken,
  sendResetEmail,
  sendVerificationEmail,
} from "../email-tokens.ts";
import { createRateLimiter, rateLimitByIp, rateLimitByUser } from "../rate-limit.ts";
import {
  grantReferralReward,
  markEmailVerified,
  normalizeReferralCode,
  recordReferral,
  referralsJoined,
} from "../referrals.ts";

interface Credentials {
  email: string;
  password: string;
}

function readCredentials(body: unknown): Credentials | null {
  const { email, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string") return null;
  return { email: email.trim().toLowerCase(), password };
}

function nameFromEmail(email: string): string {
  return email.split("@")[0];
}

async function findOrCreateGoogleUser(profile: GoogleProfile) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ googleId: profile.googleId }, { email: profile.email }] },
  });
  if (!existing) return { user: await prisma.user.create({ data: profile }), created: true };
  const user = await prisma.user.update({
    where: { id: existing.id },
    data: { googleId: profile.googleId, name: profile.name || existing.name },
  });
  return { user, created: false };
}

const referralCookie = { httpOnly: true, sameSite: "lax", secure: IS_PRODUCTION, path: OAUTH_CALLBACK_PATH, maxAge: OAUTH_STATE_MAX_AGE_MS } as const;

function queueVerificationEmail(userId: string, email: string): void {
  createToken(userId, "VERIFY")
    .then((token) => sendVerificationEmail(email, token))
    .catch((err) => console.error("Verification email failed", err));
}

export function createAuthRouter() {
  const router = Router();
  const limitAuth = rateLimitByIp(AUTH_RATE_LIMIT);
  const limitForgotIp = rateLimitByIp(FORGOT_IP_RATE_LIMIT);
  const allowForgotEmail = createRateLimiter(FORGOT_EMAIL_RATE_LIMIT);

  router.get("/google", (req, res) => {
    if (!isGoogleConfigured()) {
      res.redirect(loginErrorUrl(LOGIN_ERRORS.unavailable));
      return;
    }
    // Remember the inviter's code across the Google redirect.
    const ref = normalizeReferralCode(req.query.ref);
    if (ref) res.cookie(REFERRAL_COOKIE, ref, referralCookie);
    res.redirect(googleSignInUrl(res));
  });

  router.get("/google/callback", async (req, res) => {
    const stateIsValid = consumeOAuthState(req, res);
    const { code } = req.query;
    const referralCode = req.cookies?.[REFERRAL_COOKIE];
    res.clearCookie(REFERRAL_COOKIE, { ...referralCookie, maxAge: undefined });

    if (typeof code !== "string") {
      res.redirect(loginErrorUrl(LOGIN_ERRORS.cancelled));
      return;
    }
    if (!stateIsValid) {
      console.error("Google sign-in rejected: OAuth state mismatch.");
      res.redirect(loginErrorUrl(LOGIN_ERRORS.failed));
      return;
    }

    try {
      const profile = await exchangeCodeForProfile(code);
      const { user, created } = await findOrCreateGoogleUser(profile);
      // Google has already verified this email address.
      await markEmailVerified(user.id);
      if (created) await recordReferral(user.id, referralCode);
      const rewarded = await grantReferralReward(user.id);
      setSessionCookie(res, user.id);
      const bonus = rewarded ? `?referral=${REFERRAL_REWARD_HOURS}` : "";
      res.redirect(`${CLIENT_ORIGIN}${AFTER_LOGIN_PATH}${bonus}`);
    } catch (err) {
      console.error("Google sign-in failed", err);
      res.redirect(loginErrorUrl(LOGIN_ERRORS.failed));
    }
  });

  router.post("/signup", limitAuth, async (req, res) => {
    const credentials = readCredentials(req.body);
    if (
      !credentials ||
      credentials.email.length > MAX_EMAIL_LENGTH ||
      !EMAIL_PATTERN.test(credentials.email)
    ) {
      res.status(400).json({ error: ERRORS.invalidEmail });
      return;
    }
    const { email, password } = credentials;
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      res.status(400).json({ error: ERRORS.weakPassword });
      return;
    }
    if (await prisma.user.findUnique({ where: { email } })) {
      res.status(409).json({ error: ERRORS.emailTaken });
      return;
    }

    const user = await prisma.user.create({
      data: { email, name: nameFromEmail(email), passwordHash: await hashPassword(password) },
    });
    const referralPending = await recordReferral(user.id, (req.body as { ref?: unknown })?.ref);
    queueVerificationEmail(user.id, email);
    setSessionCookie(res, user.id);
    res.status(201).json({ user: toPublicUser(user), referralPending });
  });

  router.post("/login", limitAuth, async (req, res) => {
    const credentials = readCredentials(req.body);
    if (!credentials || credentials.password.length > MAX_PASSWORD_LENGTH) {
      res.status(401).json({ error: ERRORS.badCredentials });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: credentials.email } });
    const valid = await verifyPassword(credentials.password, user?.passwordHash ?? null);
    if (!user || !valid) {
      res.status(401).json({ error: ERRORS.badCredentials });
      return;
    }
    setSessionCookie(res, user.id);
    res.json({ user: toPublicUser(user, await referralsJoined(user.id)) });
  });

  // Always answers the same way so it cannot be used to find out which emails have accounts.
  router.post("/forgot", limitForgotIp, async (req, res) => {
    const email = readCredentials({ ...req.body, password: "" })?.email ?? "";
    if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL_LENGTH) {
      res.status(400).json({ error: ERRORS.invalidEmail });
      return;
    }

    if (allowForgotEmail(email)) {
      try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (user) await sendResetEmail(email, await createToken(user.id, "RESET"));
      } catch (err) {
        console.error("Password reset email failed", err);
      }
    }
    res.json({ ok: true });
  });

  router.post("/reset", limitAuth, async (req, res) => {
    const { token, password } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof token !== "string" || typeof password !== "string") {
      res.status(400).json({ error: ERRORS.invalidResetLink });
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      res.status(400).json({ error: ERRORS.weakPassword });
      return;
    }

    const userId = await consumeToken(token, "RESET");
    if (!userId) {
      res.status(400).json({ error: ERRORS.invalidResetLink });
      return;
    }
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(password) },
    });
    // Following the emailed link proves the person controls this address.
    await markEmailVerified(userId);
    await grantReferralReward(userId);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    setSessionCookie(res, user.id);
    res.json({ user: toPublicUser(user, await referralsJoined(user.id)) });
  });

  router.post("/verify", limitAuth, async (req, res) => {
    const token = (req.body as { token?: unknown } | undefined)?.token;
    const userId = typeof token === "string" ? await consumeToken(token, "VERIFY") : null;
    if (!userId) {
      res.status(400).json({ error: ERRORS.invalidVerifyLink });
      return;
    }
    await markEmailVerified(userId);
    const rewarded = await grantReferralReward(userId);
    res.json({ ok: true, referralBonusHours: rewarded ? REFERRAL_REWARD_HOURS : 0 });
  });

  router.post("/verify/resend", requireSession, rateLimitByUser(VERIFY_RESEND_RATE_LIMIT), async (_req, res) => {
    const user = await prisma.user.findUnique({ where: { id: res.locals.userId } });
    if (user && !user.emailVerifiedAt) queueVerificationEmail(user.id, user.email);
    res.json({ ok: true });
  });

  router.get("/me", async (req, res) => {
    const userId = sessionUserId(req);
    const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
    res.json({ user: user ? toPublicUser(user, await referralsJoined(user.id)) : null });
  });

  router.patch(
    "/me",
    requireSession,
    rateLimitByUser(ACCOUNT_RATE_LIMIT),
    async (req, res) => {
      const user = await prisma.user.findUnique({ where: { id: res.locals.userId } });
      if (!user) {
        res.status(401).json({ error: ERRORS.notSignedIn });
        return;
      }

      const result = buildProfileUpdate(user, req.body ?? {});
      if ("error" in result) {
        const premium = result.error === "premium";
        res
          .status(premium ? 403 : 400)
          .json({ error: premium ? ERRORS.premiumRequired : ERRORS.invalidProfile });
        return;
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data: result.data,
      });
      res.json({ user: toPublicUser(updated, await referralsJoined(updated.id)) });
    },
  );

  router.post("/logout", (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  return router;
}
