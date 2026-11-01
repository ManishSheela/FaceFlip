// Simulates many chat users: each connects, searches, chats a little, then skips to the next person.
// Usage: node scripts/load-test.mjs [--url http://localhost:4000] [--clients 500] [--seconds 60]
// Only point this at your own server. It creates guest sessions and chat messages, no accounts.
import { io } from "socket.io-client";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith("--")) pairs.push([arg.slice(2), all[i + 1]]);
    return pairs;
  }, []),
);
const URL = args.url ?? "http://localhost:4000";
const CLIENTS = Number(args.clients ?? 200);
const SECONDS = Number(args.seconds ?? 30);

const stats = { connected: 0, connectErrors: 0, disconnects: 0, matches: 0, banned: 0, messages: 0 };
const waits = [];
const sockets = [];

function startClient() {
  const socket = io(URL, { transports: ["websocket"], reconnection: false });
  let searchStartedAt = 0;

  const search = (event) => {
    searchStartedAt = Date.now();
    socket.emit(event, { ageConfirmed: true, gender: "Male", showMe: "Everyone" });
  };

  socket.on("connect", () => {
    stats.connected += 1;
    search("match:find");
  });
  socket.on("connect_error", () => (stats.connectErrors += 1));
  socket.on("disconnect", () => {
    stats.connected -= 1;
    stats.disconnects += 1;
  });
  socket.on("match:banned", () => (stats.banned += 1));
  socket.on("match:found", () => {
    stats.matches += 1;
    waits.push(Date.now() - searchStartedAt);
    const chatTimer = setTimeout(() => {
      socket.emit("chat:message", { text: "hello from the load test" });
      stats.messages += 1;
    }, 500 + Math.random() * 1000);
    setTimeout(() => {
      clearTimeout(chatTimer);
      if (socket.connected) search("match:next");
    }, 3000 + Math.random() * 5000);
  });
  socket.on("match:ended", () => {
    setTimeout(() => socket.connected && search("match:find"), 500 + Math.random() * 1500);
  });
  sockets.push(socket);
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

function report(label) {
  console.log(
    `${label} connected=${stats.connected}/${CLIENTS} matches=${stats.matches} ` +
      `wait avg=${Math.round(waits.reduce((a, b) => a + b, 0) / (waits.length || 1))}ms ` +
      `p95=${percentile(waits, 95)}ms errors=${stats.connectErrors} dropped=${stats.disconnects} ` +
      `banned=${stats.banned}`,
  );
}

console.log(`Load test: ${CLIENTS} clients against ${URL} for ${SECONDS}s`);
for (let i = 0; i < CLIENTS; i += 1) setTimeout(startClient, (i / CLIENTS) * 5000);

const ticker = setInterval(() => report("  ..."), 5000);
setTimeout(() => {
  clearInterval(ticker);
  report("DONE");
  sockets.forEach((socket) => socket.close());
  process.exit(stats.connectErrors > CLIENTS * 0.05 ? 1 : 0);
}, SECONDS * 1000);
