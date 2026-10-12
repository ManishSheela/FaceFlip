import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "node:http";
import { createAuthRouter } from "./auth-service.js";
import { createPremiumRouter } from "./premium-service.js";
import { initSocketServer } from "./socket/index.js";
import { CLIENT_ORIGIN, PORT, SERVER_ERROR } from "./constants.js";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(cookieParser());

const httpServer = createServer(app);
const { matches, syncAccount } = initSocketServer(httpServer);

app.get("/health", (_req, res) => res.json({ ok: true, ...matches.stats() }));

app.use("/auth", createAuthRouter({ onUserUpdated: syncAccount }));
app.use("/premium", createPremiumRouter({ onUserUpdated: syncAccount }));

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.expose ? err.message : SERVER_ERROR });
});

httpServer.listen(PORT, () => {
  console.log(`FaceFlip signaling server on http://localhost:${PORT}`);
  console.log(`Allowing client origin: ${CLIENT_ORIGIN}`);
});
