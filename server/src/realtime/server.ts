import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { sessionUserIdFromCookieHeader } from "../auth.ts";
import {
  CLIENT_ORIGIN,
  MATCH_END_REASONS,
  MAX_SOCKET_PAYLOAD_BYTES,
  PRESENCE_BROADCAST_INTERVAL_MS,
  SOCKET_RATE_LIMITS,
  type SocketEvent,
} from "../config.ts";
import { clientIp } from "../client-ip.ts";
import { ipKey } from "../moderation.ts";
import { createRateLimiter } from "../rate-limit.ts";
import { registerHandlers } from "./handlers.ts";
import { createMatchmaker, type SessionData } from "./matchmaker.ts";

function userRoom(userId: string): string {
  return `user:${userId}`;
}

export function createRealtimeServer(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: { origin: CLIENT_ORIGIN, credentials: true },
    maxHttpBufferSize: MAX_SOCKET_PAYLOAD_BYTES,
  });

  const matches = createMatchmaker(io);
  const limiters = new Map(
    Object.entries(SOCKET_RATE_LIMITS).map(([event, limit]) => [
      event,
      createRateLimiter(limit),
    ]),
  );

  const presence = () => ({ online: io.engine.clientsCount, waiting: matches.stats().waiting });
  setInterval(() => io.emit("presence", presence()), PRESENCE_BROADCAST_INTERVAL_MS).unref();

  io.on("connection", (socket) => {
    const session: SessionData = {
      userId: sessionUserIdFromCookieHeader(socket.handshake.headers.cookie),
      ipKey: ipKey(clientIp(socket.handshake.headers, socket.handshake.address)),
      gender: "Male",
      seek: null,
      blockedUserIds: new Set(),
      blockedSocketIds: new Set(),
      avoidSocketId: null,
      avoidUntil: 0,
      lastRoom: null,
    };
    socket.data = session;
    socket.emit("presence", presence());
    if (session.userId) socket.join(userRoom(session.userId));

    registerHandlers(socket, matches, (event: SocketEvent, handler) => {
      socket.on(event, async (payload: unknown, ack?: (result: unknown) => void) => {
        if (!limiters.get(event)?.(socket.id)) {
          ack?.({ ok: false });
          return;
        }
        try {
          const result = await handler(payload);
          ack?.(result);
        } catch (err) {
          console.error(`[${event}] failed`, err);
          ack?.({ ok: false });
        }
      });
    });

    socket.on("disconnect", () => {
      matches.remove(socket.id, MATCH_END_REASONS.disconnected);
    });
  });

  return {
    matches,
    presence,
    isUserOnline: (userId: string) =>
      (io.sockets.adapter.rooms.get(userRoom(userId))?.size ?? 0) > 0,
    notifyUser: (userId: string, event: string, payload: unknown) => {
      io.to(userRoom(userId)).emit(event, payload);
    },
  };
}
