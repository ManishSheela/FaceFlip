import {
  MAX_ICE_CANDIDATE_LENGTH,
  MAX_SDP_LENGTH,
  MEDIA_KINDS,
  SDP_TYPES,
} from "../constants.js";

function toSessionDescription(value, expectedType) {
  if (value?.type !== expectedType) return null;
  if (typeof value.sdp !== "string" || value.sdp.length > MAX_SDP_LENGTH) return null;
  return { type: value.type, sdp: value.sdp };
}

function toIceCandidate(value) {
  if (typeof value?.candidate !== "string") return null;
  if (value.candidate.length > MAX_ICE_CANDIDATE_LENGTH) return null;

  return {
    candidate: value.candidate,
    sdpMid: typeof value.sdpMid === "string" ? value.sdpMid : null,
    sdpMLineIndex: Number.isInteger(value.sdpMLineIndex) ? value.sdpMLineIndex : null,
    usernameFragment:
      typeof value.usernameFragment === "string" ? value.usernameFragment : null,
  };
}

export function registerSignalingHandlers({ socket, matches, on }) {
  function relay(event, payload) {
    const partner = matches.getPartner(socket.id);
    if (partner) socket.to(partner.socketId).emit(event, payload);
  }

  on("rtc:offer", (payload) => {
    const sdp = toSessionDescription(payload?.sdp, SDP_TYPES.offer);
    if (sdp) relay("rtc:offer", { sdp });
  });

  on("rtc:answer", (payload) => {
    const sdp = toSessionDescription(payload?.sdp, SDP_TYPES.answer);
    if (sdp) relay("rtc:answer", { sdp });
  });

  on("rtc:ice-candidate", (payload) => {
    const candidate = toIceCandidate(payload?.candidate);
    if (candidate) relay("rtc:ice-candidate", { candidate });
  });

  on("rtc:media-toggle", (payload) => {
    if (!MEDIA_KINDS.includes(payload?.kind)) return;
    relay("rtc:media-toggle", { kind: payload.kind, enabled: payload.enabled === true });
  });
}
