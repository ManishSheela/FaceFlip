import { Router } from "express";
import { prisma } from "./db.js";
import { ACCOUNT_RATE_LIMIT, AUTH_ERRORS } from "./constants.js";
import {
  clearSessionCookie,
  consumeOAuthState,
  exchangeCodeForProfile,
  requireSession,
  setSessionCookie,
  startGoogleSignIn,
} from "./auth.js";
import { asyncRoute, buildProfileUpdate, clientAuthUrl, toPublicUser } from "./helper.js";
import { rateLimitByUser } from "./rate-limit.js";

export function createAuthRouter({ onUserUpdated }) {
  const router = Router();

  router.get("/google", (_req, res) => res.redirect(startGoogleSignIn(res)));

  router.get(
    "/google/callback",
    asyncRoute(async (req, res) => {
      const stateIsValid = consumeOAuthState(req, res);
      const { code } = req.query;

      if (typeof code !== "string") return res.redirect(clientAuthUrl("cancelled"));
      if (!stateIsValid) {
        console.error("Google sign-in rejected: OAuth state mismatch.");
        return res.redirect(clientAuthUrl("failed"));
      }

      try {
        const profile = await exchangeCodeForProfile(code);
        const user = await prisma.user.upsert({
          where: { googleId: profile.googleId },
          update: { name: profile.name, email: profile.email, picture: profile.picture },
          create: profile,
        });

        setSessionCookie(res, user.id);
        res.redirect(clientAuthUrl());
      } catch (err) {
        console.error("Google sign-in callback failed:", err);
        res.redirect(clientAuthUrl("failed"));
      }
    }),
  );

  router.get(
    "/me",
    requireSession,
    asyncRoute(async (req, res) => {
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      if (!user) return res.status(401).json({ error: AUTH_ERRORS.notSignedIn });
      res.json({ user: toPublicUser(user) });
    }),
  );

  router.patch(
    "/me",
    requireSession,
    rateLimitByUser(ACCOUNT_RATE_LIMIT),
    asyncRoute(async (req, res) => {
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      if (!user) return res.status(401).json({ error: AUTH_ERRORS.notSignedIn });

      const { data, error } = buildProfileUpdate(user, req.body ?? {});
      if (error) return res.status(400).json({ error });

      const updated = await prisma.user.update({ where: { id: user.id }, data });
      onUserUpdated(updated);
      res.json({ user: toPublicUser(updated) });
    }),
  );

  router.post("/logout", (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  return router;
}
