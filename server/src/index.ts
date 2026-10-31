import { createServer } from "node:http";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { CLIENT_ORIGIN, ERRORS, PORT } from "./config.ts";
import { createRealtimeServer } from "./realtime/server.ts";
import { createAuthRouter } from "./routes/auth.ts";
import { createFriendsRouter } from "./routes/friends.ts";

type HttpError = Error & { status?: number };

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const httpServer = createServer(app);
const { matches, isUserOnline, notifyUser } = createRealtimeServer(httpServer);

app.get("/health", (_req, res) => {
  res.json({ ok: true, ...matches.stats() });
});
app.use("/auth", createAuthRouter());
app.use("/friends", createFriendsRouter({ isUserOnline, notifyUser }));

app.use((err: HttpError, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? ERRORS.server : ERRORS.invalidRequest });
});

httpServer.listen(PORT, () => {
  console.log(`newfaces server on http://localhost:${PORT}`);
});
