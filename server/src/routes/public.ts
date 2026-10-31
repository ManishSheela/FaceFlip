import { Router } from "express";
import { EMAIL_PATTERN, ERRORS, MAX_EMAIL_LENGTH, WAITLIST_RATE_LIMIT } from "../config.ts";
import { prisma } from "../db.ts";
import { rateLimitByIp } from "../rate-limit.ts";

export function createPublicRouter(presence: () => { online: number; waiting: number }) {
  const router = Router();

  router.get("/stats", (_req, res) => {
    res.json(presence());
  });

  router.post("/waitlist", rateLimitByIp(WAITLIST_RATE_LIMIT), async (req, res) => {
    const raw = (req.body as { email?: unknown } | undefined)?.email;
    const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
    if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
      res.status(400).json({ error: ERRORS.invalidEmail });
      return;
    }
    await prisma.waitlistEntry.upsert({ where: { email }, update: {}, create: { email } });
    res.json({ ok: true });
  });

  return router;
}
