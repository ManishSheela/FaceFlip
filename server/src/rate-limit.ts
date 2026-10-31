import type { NextFunction, Request, Response } from "express";
import { ERRORS } from "./config.ts";

interface Limit {
  max: number;
  windowMs: number;
}

export function createRateLimiter({ max, windowMs }: Limit) {
  const windows = new Map<string, { startedAt: number; count: number }>();

  setInterval(() => {
    const now = Date.now();
    for (const [key, window] of windows) {
      if (now - window.startedAt >= windowMs) windows.delete(key);
    }
  }, windowMs).unref();

  return function allow(key: string): boolean {
    const now = Date.now();
    const window = windows.get(key);

    if (!window || now - window.startedAt >= windowMs) {
      windows.set(key, { startedAt: now, count: 1 });
      return true;
    }

    window.count += 1;
    return window.count <= max;
  };
}

export function rateLimitByIp(limit: Limit) {
  const allow = createRateLimiter(limit);
  return (req: Request, res: Response, next: NextFunction) => {
    if (allow(req.ip ?? "unknown")) return next();
    res.status(429).json({ error: ERRORS.rateLimited });
  };
}

export function rateLimitByUser(limit: Limit) {
  const allow = createRateLimiter(limit);
  return (_req: Request, res: Response, next: NextFunction) => {
    if (allow(res.locals.userId)) return next();
    res.status(429).json({ error: ERRORS.rateLimited });
  };
}
