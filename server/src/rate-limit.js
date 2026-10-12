import { TOO_MANY_REQUESTS } from "./constants.js";

export function rateLimitByUser(limits) {
  const allow = createRateLimiter(limits);
  return (req, res, next) =>
    allow(req.userId) ? next() : res.status(429).json({ error: TOO_MANY_REQUESTS });
}

export function createRateLimiter({ max, windowMs }) {
  const windows = new Map();

  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, window] of windows) {
      if (now - window.startedAt >= windowMs) windows.delete(key);
    }
  }, windowMs);
  sweep.unref();

  return function allow(key) {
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
