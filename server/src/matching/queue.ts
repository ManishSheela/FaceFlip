import type { PublicGender } from "../accounts.ts";

export interface QueueEntry {
  socketId: string;
  userId: string | null;
  ipKey: string;
  gender: PublicGender;
  seek: PublicGender | null;
  blockedUserIds: Set<string>;
  blockedSocketIds: Set<string>;
  avoidSocketId: string | null;
  avoidUntil: number;
}

function wants(seeker: QueueEntry, other: QueueEntry): boolean {
  return seeker.seek === null || seeker.seek === other.gender;
}

function hasBlocked(entry: QueueEntry, other: QueueEntry): boolean {
  return (
    entry.blockedSocketIds.has(other.socketId) ||
    (other.userId !== null && entry.blockedUserIds.has(other.userId))
  );
}

function isAvoiding(entry: QueueEntry, other: QueueEntry, now: number): boolean {
  return entry.avoidSocketId === other.socketId && now < entry.avoidUntil;
}

export function isCompatible(first: QueueEntry, second: QueueEntry, now = Date.now()): boolean {
  if (first.socketId === second.socketId) return false;
  if (first.userId !== null && first.userId === second.userId) return false;
  if (!wants(first, second) || !wants(second, first)) return false;
  if (hasBlocked(first, second) || hasBlocked(second, first)) return false;
  return !isAvoiding(first, second, now) && !isAvoiding(second, first, now);
}

export class MatchQueue {
  #entries = new Map<string, QueueEntry>();

  get size(): number {
    return this.#entries.size;
  }

  has(socketId: string): boolean {
    return this.#entries.has(socketId);
  }

  remove(socketId: string): void {
    this.#entries.delete(socketId);
  }

  enqueue(entry: QueueEntry, now = Date.now()): QueueEntry | null {
    for (const candidate of this.#entries.values()) {
      if (isCompatible(entry, candidate, now)) {
        this.#entries.delete(candidate.socketId);
        return candidate;
      }
    }
    this.#entries.set(entry.socketId, entry);
    return null;
  }

  pairWaiting(now = Date.now()): [QueueEntry, QueueEntry][] {
    const pairs: [QueueEntry, QueueEntry][] = [];
    const waiting = [...this.#entries.values()];

    for (const entry of waiting) {
      if (!this.#entries.has(entry.socketId)) continue;
      this.#entries.delete(entry.socketId);

      const partner = this.enqueue(entry, now);
      if (partner) pairs.push([partner, entry]);
    }
    return pairs;
  }
}
