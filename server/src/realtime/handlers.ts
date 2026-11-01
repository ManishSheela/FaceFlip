import { randomUUID } from "node:crypto";
import type { Socket } from "socket.io";
import { isGender, isPremium, isShowMe, SEEK_GENDER } from "../accounts.ts";
import {
  FRIEND_STATES,
  MATCH_END_REASONS,
  MAX_CANDIDATE_LENGTH,
  MAX_CHAT_LENGTH,
  MAX_SDP_LENGTH,
  type SocketEvent,
} from "../config.ts";
import { prisma } from "../db.ts";
import { firstName, requestFriendship } from "../friends.ts";
import {
  activeBan,
  findBlockedUserIds,
  saveBlock,
  saveReport,
  subjectKey,
  toReportReason,
} from "../moderation.ts";
import type { Matchmaker, SessionData } from "./matchmaker.ts";

type Register = (event: SocketEvent, handler: (payload: unknown) => unknown) => void;

interface FindPayload {
  ageConfirmed?: unknown;
  gender?: unknown;
  showMe?: unknown;
}

interface SignalPayload {
  roomId?: unknown;
  description?: { type?: unknown; sdp?: unknown };
  candidate?: unknown;
}

function isValidSignal(payload: SignalPayload): boolean {
  const { description, candidate } = payload;
  if (description) {
    return (
      (description.type === "offer" || description.type === "answer") &&
      typeof description.sdp === "string" &&
      description.sdp.length <= MAX_SDP_LENGTH
    );
  }
  return (
    candidate !== undefined &&
    JSON.stringify(candidate).length <= MAX_CANDIDATE_LENGTH
  );
}

export function registerHandlers(socket: Socket, matches: Matchmaker, on: Register) {
  const session = socket.data as SessionData;

  async function prepareSearch(payload: FindPayload): Promise<boolean> {
    if (payload?.ageConfirmed !== true) return false;

    const ban = await activeBan(session);
    if (ban) {
      socket.emit("match:banned", { until: ban.until.toISOString() });
      return false;
    }

    session.gender = isGender(payload.gender) ? payload.gender : session.gender;
    session.seek = null;

    if (session.userId) {
      const [user, blockedIds] = await Promise.all([
        prisma.user.findUnique({ where: { id: session.userId } }),
        findBlockedUserIds(session.userId),
      ]);
      session.blockedUserIds = new Set(blockedIds);
      if (user && isPremium(user) && isShowMe(payload.showMe)) {
        session.seek = SEEK_GENDER[payload.showMe];
      }
    }
    return true;
  }

  on("match:find", async (payload) => {
    if (await prepareSearch(payload as FindPayload)) matches.find(socket);
  });

  on("match:next", async (payload) => {
    matches.leaveRoom(socket.id, MATCH_END_REASONS.left);
    if (await prepareSearch(payload as FindPayload)) matches.find(socket);
  });

  on("rtc:signal", (raw) => {
    const payload = raw as SignalPayload;
    const room = matches.roomOf(socket.id);
    const partner = matches.partnerOf(socket.id);
    if (!room || !partner || payload?.roomId !== room.roomId) return;
    if (!isValidSignal(payload)) return;

    socket.to(partner.socketId).emit("rtc:signal", {
      roomId: room.roomId,
      description: payload.description,
      candidate: payload.candidate,
    });
  });

  on("chat:message", (raw) => {
    const text = (raw as { text?: unknown })?.text;
    const partner = matches.partnerOf(socket.id);
    if (!partner || typeof text !== "string") return;

    const trimmed = text.trim().slice(0, MAX_CHAT_LENGTH);
    if (trimmed) {
      matches.recordMessage(socket.id, trimmed);
      socket.to(partner.socketId).emit("chat:message", { id: randomUUID(), text: trimmed });
    }
  });

  on("user:report", async (raw) => {
    const payload = raw as { reason?: unknown; block?: unknown };
    const roomId = matches.roomOf(socket.id)?.roomId ?? session.lastRoom?.roomId;
    const partner = matches.partnerOf(socket.id) ?? session.lastRoom?.partner;
    if (!roomId || !partner) return { ok: false };

    const transcript = matches.roomOf(socket.id)?.transcript ?? session.lastRoom?.transcript ?? [];
    const evidence = transcript.map((line) => ({
      from: line.socketId === socket.id ? "reporter" : "reported",
      text: line.text,
      at: new Date(line.at).toISOString(),
    }));

    const block = payload?.block === true;
    const other = matches.sessionOf(partner.socketId);
    if (block) {
      session.blockedSocketIds.add(partner.socketId);
      other?.blockedSocketIds.add(socket.id);
    }

    const results = await Promise.allSettled([
      saveReport({
        reporterId: session.userId,
        reportedId: partner.userId,
        reporterKey: subjectKey(session),
        reportedKey: subjectKey(partner),
        roomId,
        reason: toReportReason(payload?.reason),
        evidence,
      }),
      block && session.userId && partner.userId
        ? saveBlock(session.userId, partner.userId)
        : null,
    ]);
    const failures = results.filter((result) => result.status === "rejected");
    failures.forEach((failure) => console.error("[user:report] save failed", failure.reason));
    return { ok: failures.length === 0 };
  });

  on("friend:request", async () => {
    const selfId = session.userId;
    const partner = matches.partnerOf(socket.id);
    if (!selfId || !partner?.userId || partner.userId === selfId) return;

    const user = await prisma.user.findUnique({ where: { id: selfId } });
    if (!user || !isPremium(user)) return;

    const { friendship, state, notifyAddressee } = await requestFriendship(
      selfId,
      partner.userId,
    );
    const other =
      friendship.requesterId === selfId ? friendship.addressee : friendship.requester;

    socket.emit("friend:state", {
      friendshipId: friendship.id,
      state,
      name: state === FRIEND_STATES.sent ? null : firstName(other.name),
    });
    if (notifyAddressee) {
      socket.to(partner.socketId).emit("friend:state", {
        friendshipId: friendship.id,
        state: FRIEND_STATES.incoming,
        name: firstName(user.name),
      });
    }
  });
}
