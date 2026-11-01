import { Router, type NextFunction, type Request, type Response } from "express";
import { sessionUserId } from "../auth.ts";
import { BAN_DURATION_MS, ERRORS } from "../config.ts";
import { prisma } from "../db.ts";
import { banKey, userKey } from "../moderation.ts";

const MAX_REPORTS = 500;
const MAX_LIST = 200;
const RECENT_REPORTS_PER_SUBJECT = 10;
const KEY_PATTERN = /^(user|ip):[\w-]+$/;

// Admins sign in like anyone else; the isAdmin flag is set from the command line
// (npm run make-admin).
async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userId = sessionUserId(req);
  const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  if (user?.isAdmin) return next();
  res.status(401).json({ error: ERRORS.unauthorized });
}

function bodyOf(req: Request): Record<string, unknown> {
  return (req.body ?? {}) as Record<string, unknown>;
}

function validKey(value: unknown): value is string {
  return typeof value === "string" && KEY_PATTERN.test(value);
}

export function createAdminRouter(presence: () => { online: number; waiting: number }) {
  const router = Router();
  router.use(requireAdmin);

  async function loadStats() {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [users, newUsers, openReports, activeBans] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: since } } }),
      prisma.report.count({ where: { status: "OPEN" } }),
      prisma.ban.count({ where: { until: { gt: new Date() } } }),
    ]);
    return { ...presence(), users, newUsers, openReports, activeBans };
  }

  async function loadSubjects() {
    const reports = await prisma.report.findMany({
      where: { status: "OPEN", reportedKey: { not: null } },
      orderBy: { createdAt: "desc" },
      take: MAX_REPORTS,
    });

    const groups = new Map<string, typeof reports>();
    for (const report of reports) {
      const key = report.reportedKey as string;
      groups.set(key, [...(groups.get(key) ?? []), report]);
    }

    const keys = [...groups.keys()];
    const userIds = keys.filter((key) => key.startsWith("user:")).map((key) => key.slice(5));
    const [users, bans] = await Promise.all([
      prisma.user.findMany({ where: { id: { in: userIds } } }),
      prisma.ban.findMany({ where: { key: { in: keys }, until: { gt: new Date() } } }),
    ]);
    const userById = new Map(users.map((user) => [user.id, user]));
    const banByKey = new Map(bans.map((ban) => [ban.key, ban]));

    return keys
      .map((key) => {
        const items = groups.get(key) ?? [];
        const user = key.startsWith("user:") ? userById.get(key.slice(5)) : undefined;
        const reasons: Record<string, number> = {};
        for (const item of items) reasons[item.reason] = (reasons[item.reason] ?? 0) + 1;

        return {
          key,
          kind: key.startsWith("user:") ? "account" : "guest",
          name: user?.name ?? null,
          email: user?.email ?? null,
          accountCreatedAt: user?.createdAt ?? null,
          total: items.length,
          reporters: new Set(items.map((item) => item.reporterKey)).size,
          reasons,
          latestAt: items[0].createdAt,
          banUntil: banByKey.get(key)?.until ?? null,
          recent: items.slice(0, RECENT_REPORTS_PER_SUBJECT).map((item) => ({
            id: item.id,
            reason: item.reason,
            createdAt: item.createdAt,
            fromGuest: item.reporterId === null,
            evidence: item.evidence ?? [],
          })),
        };
      })
      .sort((a, b) => b.reporters - a.reporters || +new Date(b.latestAt) - +new Date(a.latestAt));
  }

  async function loadBans() {
    const bans = await prisma.ban.findMany({
      where: { until: { gt: new Date() } },
      orderBy: { until: "desc" },
      take: MAX_LIST,
    });
    const userIds = bans.filter((ban) => ban.key.startsWith("user:")).map((ban) => ban.key.slice(5));
    const users = await prisma.user.findMany({ where: { id: { in: userIds } } });
    const userById = new Map(users.map((user) => [userKey(user.id), user]));

    return bans.map((ban) => ({
      ...ban,
      name: userById.get(ban.key)?.name ?? null,
      email: userById.get(ban.key)?.email ?? null,
    }));
  }

  router.get("/overview", async (_req, res) => {
    const [stats, subjects, bans] = await Promise.all([loadStats(), loadSubjects(), loadBans()]);
    res.json({ stats, subjects, bans });
  });

  router.post("/reports/dismiss", async (req, res) => {
    const { key } = bodyOf(req);
    if (!validKey(key)) {
      res.status(400).json({ error: ERRORS.invalidRequest });
      return;
    }
    await prisma.report.updateMany({
      where: { reportedKey: key, status: "OPEN" },
      data: { status: "DISMISSED", reviewedAt: new Date() },
    });
    res.json({ ok: true });
  });

  router.post("/bans", async (req, res) => {
    const { key, hours, reason } = bodyOf(req);
    if (!validKey(key)) {
      res.status(400).json({ error: ERRORS.invalidRequest });
      return;
    }
    const duration = typeof hours === "number" && hours > 0 ? hours * 3_600_000 : BAN_DURATION_MS;
    await banKey(key, duration, typeof reason === "string" ? reason.slice(0, 200) : "Admin ban");
    await prisma.report.updateMany({
      where: { reportedKey: key, status: "OPEN" },
      data: { status: "ACTIONED", reviewedAt: new Date() },
    });
    res.json({ ok: true });
  });

  router.delete("/bans", async (req, res) => {
    const { key } = bodyOf(req);
    if (!validKey(key)) {
      res.status(400).json({ error: ERRORS.invalidRequest });
      return;
    }
    await prisma.ban.deleteMany({ where: { key } });
    res.json({ ok: true });
  });

  router.get("/waitlist", async (_req, res) => {
    const entries = await prisma.waitlistEntry.findMany({ orderBy: { createdAt: "asc" } });
    res.json({ count: entries.length, entries });
  });

  return router;
}
