import { DEFAULT_GENDER, GENDERS, MATCH_END_REASONS } from "../constants.js";

export function registerMatchHandlers({ socket, matches, on }) {
  function declareGuestGender(payload) {
    if (socket.data.userId) return;
    socket.data.gender = GENDERS.includes(payload?.gender) ? payload.gender : DEFAULT_GENDER;
  }

  on("match:find", (payload) => {
    declareGuestGender(payload);
    matches.findMatch(socket);
  });

  on("match:skip", (payload) => {
    declareGuestGender(payload);
    matches.leaveRoom(socket.id, MATCH_END_REASONS.partnerSkipped);
    matches.findMatch(socket);
  });
}
