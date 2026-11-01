import { randomUUID } from "node:crypto";
import { MAX_EVIDENCE_MESSAGES } from "../config.ts";
import type { QueueEntry } from "./queue.ts";

export interface TranscriptLine {
  socketId: string;
  text: string;
  at: number;
}

export interface Room {
  roomId: string;
  members: [QueueEntry, QueueEntry];
  transcript: TranscriptLine[];
}

export class RoomRegistry {
  #rooms = new Map<string, Room>();

  get size(): number {
    return new Set(this.#rooms.values()).size;
  }

  create(first: QueueEntry, second: QueueEntry): Room {
    const room: Room = { roomId: randomUUID(), members: [first, second], transcript: [] };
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

  record(socketId: string, text: string): void {
    const room = this.roomOf(socketId);
    if (!room) return;
    room.transcript.push({ socketId, text, at: Date.now() });
    if (room.transcript.length > MAX_EVIDENCE_MESSAGES) room.transcript.shift();
  }

  destroy(socketId: string): QueueEntry | null {
    const partner = this.partnerOf(socketId);
    const room = this.roomOf(socketId);
    if (!room) return null;

    for (const member of room.members) this.#rooms.delete(member.socketId);
    return partner;
  }
}
