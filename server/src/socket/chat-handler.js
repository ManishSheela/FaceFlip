import { randomUUID } from "node:crypto";
import { MAX_CHAT_LENGTH } from "../constants.js";

export function registerChatHandlers({ socket, matches, on }) {
  function sendToPartner(event, payload) {
    const partner = matches.getPartner(socket.id);
    if (partner) socket.to(partner.socketId).emit(event, payload);
  }

  on("chat:message", (payload) => {
    if (typeof payload?.text !== "string") return;

    const text = payload.text.trim().slice(0, MAX_CHAT_LENGTH);
    if (!text) return;

    sendToPartner("chat:message", { id: randomUUID(), text, timestamp: Date.now() });
  });

  on("chat:typing", (payload) => {
    sendToPartner("chat:typing", { isTyping: payload?.isTyping === true });
  });
}
