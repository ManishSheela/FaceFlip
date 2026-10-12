import { randomUUID } from "node:crypto";

export class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.socketToRoom = new Map();
  }

  createRoom(first, second) {
    const room = {
      roomId: randomUUID(),
      members: [first, second],
      createdAt: Date.now(),
    };

    this.rooms.set(room.roomId, room);
    this.socketToRoom.set(first.socketId, room.roomId);
    this.socketToRoom.set(second.socketId, room.roomId);
    return room;
  }

  getRoom(socketId) {
    const roomId = this.socketToRoom.get(socketId);
    return roomId ? (this.rooms.get(roomId) ?? null) : null;
  }

  getPartner(socketId) {
    const room = this.getRoom(socketId);
    return room?.members.find((member) => member.socketId !== socketId) ?? null;
  }

  isBusy(socketId) {
    return this.socketToRoom.has(socketId);
  }

  destroyRoom(socketId) {
    const room = this.getRoom(socketId);
    if (!room) return null;

    for (const member of room.members) this.socketToRoom.delete(member.socketId);
    this.rooms.delete(room.roomId);

    return room.members.find((member) => member.socketId !== socketId) ?? null;
  }

  get activeRoomCount() {
    return this.rooms.size;
  }
}
