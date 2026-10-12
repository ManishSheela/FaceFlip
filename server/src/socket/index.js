import { Server } from "socket.io";
import { prisma } from "../db.js";
import { getSessionUserIdFromCookieHeader } from "../auth.js";
import { createMatchService } from "../matching/match-service.js";
import { findBlockedUserIds } from "../moderation-store.js";
import { createRateLimiter } from "../rate-limit.js";
import { debugLog } from "../log.js";
import { registerMatchHandlers } from "./match-handler.js";
import { registerSignalingHandlers } from "./signaling-handler.js";
import { registerChatHandlers } from "./chat-handler.js";
import { registerModerationHandlers } from "./moderation-handler.js";
import {
  CLIENT_ORIGIN,
  DEFAULT_GENDER,
  FILTERABLE_GENDERS,
  IS_PRODUCTION,
  MATCH_END_REASONS,
  MAX_SOCKET_PAYLOAD_BYTES,
  SERVER_ERROR,
  SOCKET_PING_INTERVAL_MS,
  SOCKET_PING_TIMEOUT_MS,
  SOCKET_RATE_LIMITS,
  STATS_INTERVAL_MS,
  USER_ROOM_PREFIX,
} from "../constants.js";

function genderFromDb(value) {
  const gender = value?.toLowerCase();
  return FILTERABLE_GENDERS.includes(gender) ? gender : DEFAULT_GENDER;
}

function applyAccount(data, user) {
  data.gender = genderFromDb(user.gender);
  data.genderPref = user.genderPref.toLowerCase();
  data.premiumExpiresAt = user.premiumExpiresAt;
}

function userRoom(userId) {
  return `${USER_ROOM_PREFIX}${userId}`;
}

export function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: CLIENT_ORIGIN, credentials: true },
    pingInterval: SOCKET_PING_INTERVAL_MS,
    pingTimeout: SOCKET_PING_TIMEOUT_MS,
    maxHttpBufferSize: MAX_SOCKET_PAYLOAD_BYTES,
  });

  const matches = createMatchService(io);
  const limiters = Object.fromEntries(
    Object.entries(SOCKET_RATE_LIMITS).map(([event, limit]) => [
      event,
      createRateLimiter(limit),
    ]),
  );

  io.use(async (socket, next) => {
    Object.assign(socket.data, {
      userId: null,
      gender: DEFAULT_GENDER,
      genderPref: null,
      premiumExpiresAt: null,
      blockedUserIds: new Set(),
      blockedSocketIds: new Set(),
      lastPartnerSocketId: null,
    });

    const userId = getSessionUserIdFromCookieHeader(socket.handshake.headers.cookie);
    if (!userId) return next();

    try {
      const [user, blockedUserIds] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        findBlockedUserIds(userId),
      ]);
      if (user) {
        socket.data.userId = user.id;
        socket.data.blockedUserIds = new Set(blockedUserIds);
        applyAccount(socket.data, user);
      }
      next();
    } catch (err) {
      console.error("Socket identity lookup failed", err);
      next(new Error(SERVER_ERROR));
    }
  });

  io.on("connection", (socket) => {
    debugLog(`[CONNECT] ${socket.id}`);
    if (socket.data.userId) socket.join(userRoom(socket.data.userId));

    const on = (event, handler) => {
      const allow = limiters[event];
      if (!allow) throw new Error(`Missing rate limit for socket event "${event}".`);

      socket.on(event, async (payload) => {
        if (!allow(socket.id)) return;
        try {
          await handler(payload);
        } catch (err) {
          console.error(`[${event}] failed`, err);
        }
      });
    };

    const context = { socket, matches, on };
    registerMatchHandlers(context);
    registerSignalingHandlers(context);
    registerChatHandlers(context);
    registerModerationHandlers(context);

    socket.on("disconnect", (reason) => {
      debugLog(`[DISCONNECT] ${socket.id} ${reason}`);
      matches.removeSocket(socket.id, MATCH_END_REASONS.partnerDisconnected);
    });
  });

  function syncAccount(user) {
    const socketIds = io.sockets.adapter.rooms.get(userRoom(user.id)) ?? [];
    for (const socketId of socketIds) {
      const socket = io.sockets.sockets.get(socketId);
      if (!socket) continue;
      applyAccount(socket.data, user);
      matches.requeue(socket);
    }
  }

  if (!IS_PRODUCTION) {
    setInterval(() => {
      debugLog(
        "[STATS]",
        JSON.stringify({ ...matches.stats(), connections: io.engine.clientsCount }),
      );
    }, STATS_INTERVAL_MS).unref();
  }

  return { io, matches, syncAccount };
}
