import { randomUUID } from "node:crypto";
import type { QueueEntry } from "./queue.ts";

export interface Room {
  roomId: string;
  members: [QueueEntry, QueueEntry];
}

export class RoomRegistry {
  #rooms = new Map<string, Room>();

  get size(): number {
    return new Set(this.#rooms.values()).size;
  }

  create(first: QueueEntry, second: QueueEntry): Room {
    const room: Room = { roomId: randomUUID(), members: [first, second] };
    this.#rooms.set(first.socketId, room);
    this.#rooms.set(second.socketId, room);
    return room;
  }

  roomOf(socketId: string): Room | null {
    return this.#rooms.get(socketId) ?? null;
  }

  partnerOf(socketId: string): QueueEntry | null {
    const room = this.roomOf(socketId);
    return room?.members.find((member) => member.socketId !== socketId) ?? null;
  }

  destroy(socketId: string): QueueEntry | null {
    const partner = this.partnerOf(socketId);
    const room = this.roomOf(socketId);
    if (!room) return null;

    for (const member of room.members) this.#rooms.delete(member.socketId);
    return partner;
  }
}
