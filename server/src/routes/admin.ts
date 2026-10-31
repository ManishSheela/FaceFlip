import { timingSafeEqual } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { ADMIN_TOKEN, BAN_DURATION_MS, ERRORS } from "../config.ts";
import { prisma } from "../db.ts";
import { banKey } from "../moderation.ts";

const MAX_LIST = 200;

function isAdmin(req: Request): boolean {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!ADMIN_TOKEN || token.length !== ADMIN_TOKEN.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(ADMIN_TOKEN));
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (isAdmin(req)) return next();
  res.status(401).json({ error: ERRORS.unauthorized });
}

// Moderation tools for the operator. Disabled entirely until ADMIN_TOKEN is set.
export function createAdminRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get("/reports", async (_req, res) => {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: MAX_LIST,
    });
    res.json({ reports });
  });

  router.get("/bans", async (_req, res) => {
    const bans = await prisma.ban.findMany({
      where: { until: { gt: new Date() } },
      orderBy: { until: "desc" },
      take: MAX_LIST,
    });
    res.json({ bans });
  });

  router.post("/bans", async (req, res) => {
    const { key, hours, reason } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof key !== "string" || !/^(user|ip):[\w-]+$/.test(key)) {
      res.status(400).json({ error: ERRORS.invalidRequest });
      return;
    }
    const duration = typeof hours === "number" && hours > 0 ? hours * 3_600_000 : BAN_DURATION_MS;
    await banKey(key, duration, typeof reason === "string" ? reason.slice(0, 200) : "Admin ban");
    res.json({ ok: true });
  });

  router.delete("/bans/:key", async (req, res) => {
    await prisma.ban.deleteMany({ where: { key: req.params.key } });
    res.json({ ok: true });
  });

  router.get("/waitlist", async (_req, res) => {
    const entries = await prisma.waitlistEntry.findMany({ orderBy: { createdAt: "asc" } });
    res.json({ count: entries.length, entries });
  });

  return router;
}
