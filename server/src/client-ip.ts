import type { IncomingHttpHeaders } from "node:http";
import { TRUST_PROXY } from "./config.ts";

// Behind a reverse proxy the socket address is the proxy, so the real client is
// the first entry of X-Forwarded-For. Only trusted when TRUST_PROXY is set,
// otherwise any client could spoof it.
export function clientIp(headers: IncomingHttpHeaders, address: string): string {
  if (TRUST_PROXY) {
    const forwarded = headers["x-forwarded-for"];
    const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
    if (first) return first;
  }
  return address;
}
