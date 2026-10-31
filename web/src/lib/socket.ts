import { io, type Socket } from "socket.io-client";
import { API_URL } from "@/constants";

let socket: Socket | null = null;

export function getSocket(): Socket {
	socket ??= io(API_URL, { withCredentials: true, autoConnect: false });
	return socket;
}
