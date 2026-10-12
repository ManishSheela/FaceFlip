import {
  ANY_GENDER,
  CALL_ROLES,
  FILTERABLE_GENDERS,
  ICE_SERVERS,
} from "../constants.js";
import { isPremiumActive } from "../helper.js";
import { debugLog } from "../log.js";
import { MatchmakingQueue } from "./matchmaking-queue.js";
import { RoomManager } from "./room-manager.js";

function preferredGender(account) {
  return account.userId &&
    FILTERABLE_GENDERS.includes(account.genderPref) &&
    isPremiumActive(account)
    ? account.genderPref
    : ANY_GENDER;
}

function toQueueEntry(socket) {
  const { data } = socket;
  return {
    socketId: socket.id,
    userId: data.userId,
    gender: data.gender,
    preferGender: preferredGender(data),
    blockedUserIds: data.blockedUserIds,
    blockedSocketIds: data.blockedSocketIds,
    lastPartnerSocketId: data.lastPartnerSocketId,
  };
}

export function createMatchService(io) {
  const queue = new MatchmakingQueue();
  const rooms = new RoomManager();

  const accountOf = (socketId) => io.sockets.sockets.get(socketId)?.data ?? null;

  function emitSearching(socket) {
    socket.emit("match:searching", {
      position: queue.positionOf(socket.id),
      waiting: queue.size,
      online: io.engine.clientsCount,
    });
  }

  function startRoom(first, second) {
    const room = rooms.createRoom(first, second);

    room.members.forEach((member, index) => {
      const partner = room.members[1 - index];
      io.to(member.socketId).emit("match:found", {
        roomId: room.roomId,
        role: CALL_ROLES[index],
        partner: { gender: partner.gender },
        iceServers: ICE_SERVERS,
      });
    });

    debugLog(`[MATCH] ${first.socketId} <-> ${second.socketId}`);
  }

  function findMatch(socket) {
    if (rooms.isBusy(socket.id)) return;
    if (queue.isWaiting(socket.id)) return emitSearching(socket);

    const entry = toQueueEntry(socket);
    const partner = queue.enqueue(entry);
    if (partner) startRoom(partner, entry);
    else emitSearching(socket);
  }

  function requeue(socket) {
    if (!queue.isWaiting(socket.id)) return;
    queue.dequeue(socket.id);
    findMatch(socket);
  }

  function leaveRoom(socketId, reasonForPartner) {
    const partner = rooms.destroyRoom(socketId);
    if (!partner) return null;

    const self = accountOf(socketId);
    const other = accountOf(partner.socketId);
    if (self) self.lastPartnerSocketId = partner.socketId;
    if (other) other.lastPartnerSocketId = socketId;

    io.to(partner.socketId).emit("match:ended", { reason: reasonForPartner });
    return partner;
  }

  function removeSocket(socketId, reasonForPartner) {
    queue.dequeue(socketId);
    leaveRoom(socketId, reasonForPartner);
  }

  return {
    findMatch,
    requeue,
    leaveRoom,
    removeSocket,
    getPartner: (socketId) => rooms.getPartner(socketId),
    getRoom: (socketId) => rooms.getRoom(socketId),
    accountOf,
    stats: () => ({ waiting: queue.size, activeRooms: rooms.activeRoomCount }),
  };
}
