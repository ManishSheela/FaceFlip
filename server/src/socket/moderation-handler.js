import {
  MATCH_END_REASONS,
  MAX_REPORT_DETAILS_LENGTH,
  REPORT_REASONS,
} from "../constants.js";
import { saveBlock, saveReport } from "../moderation-store.js";

function reportReason(value) {
  return typeof value === "string" && Object.hasOwn(REPORT_REASONS, value)
    ? REPORT_REASONS[value]
    : REPORT_REASONS.other;
}

export function registerModerationHandlers({ socket, matches, on }) {
  on("user:report", async (payload) => {
    const room = matches.getRoom(socket.id);
    const partner = matches.getPartner(socket.id);
    if (!room || !partner) return;

    await saveReport({
      reporterId: socket.data.userId,
      reportedId: partner.userId,
      roomId: room.roomId,
      reason: reportReason(payload?.reason),
      note:
        typeof payload?.details === "string"
          ? payload.details.slice(0, MAX_REPORT_DETAILS_LENGTH)
          : null,
    });
    socket.emit("user:report-ack", { success: true });
  });

  on("user:block-and-skip", async () => {
    const partner = matches.getPartner(socket.id);
    if (!partner) return;

    const self = socket.data;
    const other = matches.accountOf(partner.socketId);
    const bothSignedIn = Boolean(self.userId && partner.userId);

    self.blockedSocketIds.add(partner.socketId);
    other?.blockedSocketIds.add(socket.id);
    if (bothSignedIn) {
      self.blockedUserIds.add(partner.userId);
      other?.blockedUserIds.add(self.userId);
    }

    matches.leaveRoom(socket.id, MATCH_END_REASONS.partnerLeft);
    socket.emit("match:ended", { reason: MATCH_END_REASONS.blocked });

    if (bothSignedIn) await saveBlock(self.userId, partner.userId);
  });
}
