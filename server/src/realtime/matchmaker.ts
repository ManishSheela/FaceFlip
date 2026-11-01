import type { Server, Socket } from "socket.io";
import type { PublicGender } from "../accounts.ts";
import {
  getIceServers,
  QUEUE_SWEEP_INTERVAL_MS,
  REMATCH_COOLDOWN_MS,
} from "../config.ts";
import { MatchQueue, type QueueEntry } from "../matching/queue.ts";
import { RoomRegistry, type TranscriptLine } from "../matching/rooms.ts";

export interface SessionData {
  userId: string | null;
  ipKey: string;
  gender: PublicGender;
  seek: PublicGender | null;
  blockedUserIds: Set<string>;
  blockedSocketIds: Set<string>;
  avoidSocketId: string | null;
  avoidUntil: number;
  lastRoom: { roomId: string; partner: QueueEntry; transcript: TranscriptLine[] } | null;
}

function toQueueEntry(socket: Socket): QueueEntry {
  const {
    userId,
    ipKey,
    gender,
    seek,
    blockedUserIds,
    blockedSocketIds,
    avoidSocketId,
    avoidUntil,
  } = socket.data as SessionData;
  return {
    socketId: socket.id,
    userId,
    ipKey,
    gender,
    seek,
    blockedUserIds,
    blockedSocketIds,
    avoidSocketId,
    avoidUntil,
  };
}

export type Matchmaker = ReturnType<typeof createMatchmaker>;

export function createMatchmaker(io: Server) {
  const queue = new MatchQueue();
  const rooms = new RoomRegistry();

  function sessionOf(socketId: string): SessionData | null {
    return (io.sockets.sockets.get(socketId)?.data as SessionData) ?? null;
  }

  function startRoom(first: QueueEntry, second: QueueEntry) {
    const room = rooms.create(first, second);

    room.members.forEach((member, index) => {
      const partner = room.members[1 - index];
      io.to(member.socketId).emit("match:found", {
        roomId: room.roomId,
        role: index === 0 ? "initiator" : "responder",
        partner: { gender: partner.gender, signedIn: partner.userId !== null },
        iceServers: getIceServers(),
      });
    });
  }

  function find(socket: Socket) {
    if (!socket.connected || rooms.roomOf(socket.id)) return;

    queue.remove(socket.id);
    const entry = toQueueEntry(socket);
    const partner = queue.enqueue(entry);
    if (partner) startRoom(partner, entry);
    else socket.emit("match:searching", { online: io.engine.clientsCount });
  }

  function leaveRoom(socketId: string, reasonForPartner: string) {
    const room = rooms.roomOf(socketId);
    const partner = rooms.destroy(socketId);
    if (!room || !partner) return;

    const avoidUntil = Date.now() + REMATCH_COOLDOWN_MS;
    const self = sessionOf(socketId);
    const other = sessionOf(partner.socketId);
    const [first, second] = room.members;
    const member = first.socketId === socketId ? first : second;

    if (self) {
      Object.assign(self, {
        avoidSocketId: partner.socketId,
        avoidUntil,
        lastRoom: { roomId: room.roomId, partner, transcript: room.transcript },
      });
    }
    if (other) {
      Object.assign(other, {
        avoidSocketId: socketId,
        avoidUntil,
        lastRoom: { roomId: room.roomId, partner: member, transcript: room.transcript },
      });
    }

    io.to(partner.socketId).emit("match:ended", { reason: reasonForPartner });
  }

  function remove(socketId: string, reasonForPartner: string) {
    queue.remove(socketId);
    leaveRoom(socketId, reasonForPartner);
  }

  setInterval(() => {
    for (const [first, second] of queue.pairWaiting()) startRoom(first, second);
  }, QUEUE_SWEEP_INTERVAL_MS).unref();

  return {
    find,
    leaveRoom,
    remove,
    sessionOf,
    roomOf: (socketId: string) => rooms.roomOf(socketId),
    partnerOf: (socketId: string) => rooms.partnerOf(socketId),
    recordMessage: (socketId: string, text: string) => rooms.record(socketId, text),
    stats: () => ({ waiting: queue.size, activeRooms: rooms.size })
  };
}
