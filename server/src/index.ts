import { createServer } from "node:http";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import {
  CLIENT_ORIGIN,
  ERRORS,
  EVIDENCE_CLEANUP_INTERVAL_MS,
  PORT,
  TRUST_PROXY,
} from "./config.ts";
import { prisma } from "./db.ts";
import { deleteExpiredEvidence } from "./moderation.ts";
import { createRealtimeServer } from "./realtime/server.ts";
import { createAdminRouter } from "./routes/admin.ts";
import { createAuthRouter } from "./routes/auth.ts";
import { createFriendsRouter } from "./routes/friends.ts";
import { createPublicRouter } from "./routes/public.ts";

type HttpError = Error & { status?: number };

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", TRUST_PROXY ? 1 : false);
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const httpServer = createServer(app);
const { matches, presence, isUserOnline, notifyUser } = createRealtimeServer(httpServer);

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, ...matches.stats() });
  } catch (err) {
    console.error("Health check failed", err);
    res.status(503).json({ ok: false });
  }
});
app.use(createPublicRouter(presence));
app.use("/admin", createAdminRouter(presence));
app.use("/auth", createAuthRouter());
app.use("/friends", createFriendsRouter({ isUserOnline, notifyUser }));

app.use((err: HttpError, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? ERRORS.server : ERRORS.invalidRequest });
});

const cleanUpEvidence = () =>
  deleteExpiredEvidence().catch((err) => console.error("Evidence cleanup failed", err));
void cleanUpEvidence();
setInterval(cleanUpEvidence, EVIDENCE_CLEANUP_INTERVAL_MS).unref();

process.on("unhandledRejection", (reason) => console.error("Unhandled rejection", reason));

function shutdown() {
  httpServer.close(() => void prisma.$disconnect().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5_000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

httpServer.listen(PORT, () => {
  console.log(`newfaces server on http://localhost:${PORT}`);
});
