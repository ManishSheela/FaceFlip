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
} from "../config.ts";
import { prisma } from "../db.ts";
import { hashPassword, verifyPassword } from "../passwords.ts";
import { consumeResetToken, createResetToken, sendResetEmail } from "../password-reset.ts";
import { createRateLimiter, rateLimitByIp, rateLimitByUser } from "../rate-limit.ts";
import { applyReferral, normalizeReferralCode, referralsJoined } from "../referrals.ts";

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
      const rewarded = created && (await applyReferral(user.id, referralCode));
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
    const rewarded = await applyReferral(user.id, (req.body as { ref?: unknown })?.ref);
    const fresh = rewarded
      ? ((await prisma.user.findUnique({ where: { id: user.id } })) ?? user)
      : user;
    setSessionCookie(res, user.id);
    res.status(201).json({
      user: toPublicUser(fresh),
      referralBonusHours: rewarded ? REFERRAL_REWARD_HOURS : 0,
    });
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
        if (user) await sendResetEmail(email, await createResetToken(user.id));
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

    const userId = await consumeResetToken(token);
    if (!userId) {
      res.status(400).json({ error: ERRORS.invalidResetLink });
      return;
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(password) },
    });
    setSessionCookie(res, user.id);
    res.json({ user: toPublicUser(user, await referralsJoined(user.id)) });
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
