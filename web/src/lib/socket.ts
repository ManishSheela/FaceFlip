import { io, type Socket } from "socket.io-client";
import {
	API_URL,
	SOCKET_CONNECT_TIMEOUT_MS,
	SOCKET_RECONNECT_DELAY_MAX_MS,
	SOCKET_RECONNECT_DELAY_MS,
} from "@/constants";

let socket: Socket | null = null;

export function getSocket(): Socket {
	socket ??= io(API_URL, {
		withCredentials: true,
		autoConnect: false,
		reconnectionDelay: SOCKET_RECONNECT_DELAY_MS,
		reconnectionDelayMax: SOCKET_RECONNECT_DELAY_MAX_MS,
		timeout: SOCKET_CONNECT_TIMEOUT_MS,
	});
	return socket;
}

export function emitToServer(event: string, data?: unknown) {
	getSocket().emit(event, data);
}
