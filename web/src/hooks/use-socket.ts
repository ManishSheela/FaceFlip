"use client";

import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

export type SocketListeners = Record<string, (payload: never) => void>;

export function useSocketConnection(listeners: SocketListeners) {
	const [isConnected, setIsConnected] = useState(false);
	const listenersRef = useRef(listeners);

	useEffect(() => {
		listenersRef.current = listeners;
	});

	useEffect(() => {
		const socket = getSocket();
		const onConnect = () => setIsConnected(true);
		const onDisconnect = () => setIsConnected(false);

		const forwarders = Object.keys(listenersRef.current).map((event) => {
			const forward = (payload: unknown) =>
				listenersRef.current[event]?.(payload as never);
			socket.on(event, forward);
			return () => socket.off(event, forward);
		});

		socket.on("connect", onConnect);
		socket.on("disconnect", onDisconnect);
		socket.connect();

		return () => {
			forwarders.forEach((off) => off());
			socket.off("connect", onConnect);
			socket.off("disconnect", onDisconnect);
			socket.disconnect();
			setIsConnected(false);
		};
	}, []);

	return { isConnected };
}
