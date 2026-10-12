import { ANY_GENDER } from "../constants.js";

function wants(seeker, candidate) {
  return seeker.preferGender === ANY_GENDER || seeker.preferGender === candidate.gender;
}

function avoids(seeker, candidate) {
  return (
    seeker.lastPartnerSocketId === candidate.socketId ||
    seeker.blockedSocketIds.has(candidate.socketId) ||
    (candidate.userId !== null && seeker.blockedUserIds.has(candidate.userId))
  );
}

export function isCompatible(a, b) {
  return (
    a.socketId !== b.socketId &&
    wants(a, b) &&
    wants(b, a) &&
    !avoids(a, b) &&
    !avoids(b, a)
  );
}

export class MatchmakingQueue {
  constructor() {
    this.queue = new Map();
  }

  enqueue(entry) {
    this.queue.delete(entry.socketId);

    for (const candidate of this.queue.values()) {
      if (!isCompatible(entry, candidate)) continue;
      this.queue.delete(candidate.socketId);
      return candidate;
    }

    this.queue.set(entry.socketId, entry);
    return null;
  }

  dequeue(socketId) {
    return this.queue.delete(socketId);
  }

  isWaiting(socketId) {
    return this.queue.has(socketId);
  }

  positionOf(socketId) {
    let position = 0;
    for (const id of this.queue.keys()) {
      position += 1;
      if (id === socketId) return position;
    }
    return 0;
  }

  get size() {
    return this.queue.size;
  }
}
