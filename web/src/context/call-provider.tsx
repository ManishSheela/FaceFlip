"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
	type ReactNode,
} from "react";
import {
	COPY,
	MAX_CHAT_LENGTH,
	PEER_CONNECT_TIMEOUT_MS,
	REPORT_TIMEOUT_MS,
} from "@/constants";
import { usePeerConnection } from "@/hooks/use-peer-connection";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import type {
	CallFriend,
	CallPhase,
	ChatMessage,
	FriendAcceptedPayload,
	FriendStatePayload,
	MatchFound,
	MatchPartner,
	PeerSignal,
	ReportReason,
} from "@/types";

interface CallState {
	phase: CallPhase;
	roomId: string | null;
	partner: MatchPartner | null;
	remoteStream: MediaStream | null;
	messages: ChatMessage[];
	friend: CallFriend;
}

type CallAction =
	| { type: "phase"; phase: CallPhase }
	| { type: "matched"; roomId: string; partner: MatchPartner }
	| { type: "connected" }
	| { type: "remote-stream"; stream: MediaStream }
	| { type: "message"; message: ChatMessage }
	| { type: "friend-state"; friend: CallFriend }
	| { type: "friend-accepted"; friendshipId: string }
	| { type: "friend-declined"; friendshipId: string };

const NO_FRIEND: CallFriend = { state: "none", friendshipId: null, name: null };

const EMPTY_ROOM = {
	roomId: null,
	partner: null,
	remoteStream: null,
	messages: [],
	friend: NO_FRIEND,
} satisfies Partial<CallState>;

const INITIAL_STATE: CallState = { ...EMPTY_ROOM, phase: "media" };

function callReducer(state: CallState, action: CallAction): CallState {
	switch (action.type) {
		case "phase":
			return { ...state, ...EMPTY_ROOM, phase: action.phase };
		case "matched":
			return {
				...state,
				...EMPTY_ROOM,
				phase: "connecting",
				roomId: action.roomId,
				partner: action.partner,
			};
		case "connected":
			return state.phase === "connecting" ? { ...state, phase: "connected" } : state;
		case "remote-stream":
			return { ...state, remoteStream: action.stream };
		case "message":
			return { ...state, messages: [...state.messages, action.message] };
		case "friend-state":
			return { ...state, friend: action.friend };
		case "friend-accepted":
			return state.friend.friendshipId === action.friendshipId
				? { ...state, friend: { ...state.friend, state: "friends" } }
				: state;
		case "friend-declined":
			return state.friend.friendshipId === action.friendshipId
				? { ...state, friend: NO_FRIEND }
				: state;
	}
}

interface CallValue extends CallState {
	online: number;
	localStream: MediaStream | null;
	micOn: boolean;
	camOn: boolean;
	toggleMic: () => void;
	toggleCam: () => void;
	skip: () => void;
	retry: () => void;
	applyFilters: () => void;
	sendMessage: (text: string) => void;
	requestFriend: () => void;
	respondToFriend: (accept: boolean) => Promise<void>;
	report: (reason: ReportReason, block: boolean) => void;
}

const CallContext = createContext<CallValue | null>(null);

export function CallProvider({ children }: { children: ReactNode }) {
	const { preferences, isPremium } = useSession();
	const showToast = useToast();
	const [state, dispatch] = useReducer(callReducer, INITIAL_STATE);
	const [online, setOnline] = useState(0);
	const roomIdRef = useRef<string | null>(null);
	const friendRef = useRef(state.friend);
	const searchOptions = useRef({ preferences, isPremium });
	const peerFailed = useRef<() => void>(() => {});
	const connectAttempt = useRef(0);

	useEffect(() => {
		searchOptions.current = { preferences, isPremium };
		friendRef.current = state.friend;
	});

	const peer = usePeerConnection({
		onRemoteStream: (stream) => dispatch({ type: "remote-stream", stream }),
		onConnected: () => dispatch({ type: "connected" }),
		onFailed: () => peerFailed.current(),
		onSignal: (signal) => {
			const roomId = roomIdRef.current;
			if (roomId) getSocket().emit("rtc:signal", { ...signal, roomId });
		},
	});
	const { closePeer, handleSignal, openPeer, setQuality, startLocal, stopLocal } = peer;

	const leaveRoom = useCallback(() => {
		roomIdRef.current = null;
		closePeer();
	}, [closePeer]);

	const search = useCallback(
		(event: "match:find" | "match:next") => {
			const { gender, showMe } = searchOptions.current.preferences;
			leaveRoom();
			dispatch({ type: "phase", phase: "searching" });
			getSocket().emit(event, { ageConfirmed: true, gender, showMe });
		},
		[leaveRoom],
	);

	const handlePeerFailed = useCallback(() => {
		if (!roomIdRef.current) return;
		showToast(COPY.toasts.connectFailed);
		search("match:next");
	}, [search, showToast]);

	useEffect(() => {
		peerFailed.current = handlePeerFailed;
	}, [handlePeerFailed]);

	const connect = useCallback(async () => {
		const { preferences: current, isPremium: premium } = searchOptions.current;
		const attempt = ++connectAttempt.current;
		const isCurrent = () => attempt === connectAttempt.current;

		dispatch({ type: "phase", phase: "media" });
		try {
			if (await startLocal(premium && current.hd, isCurrent)) getSocket().connect();
		} catch {
			if (isCurrent()) dispatch({ type: "phase", phase: "blocked" });
		}
	}, [startLocal]);

	useEffect(() => {
		const socket = getSocket();
		let active = true;

		const failRoom = (roomId: string) => {
			if (roomIdRef.current === roomId) handlePeerFailed();
		};

		const listeners = {
			connect: () => search("match:find"),
			disconnect: () => {
				leaveRoom();
				if (active) dispatch({ type: "phase", phase: "offline" });
			},
			connect_error: () => dispatch({ type: "phase", phase: "offline" }),
			"match:found": ({ roomId, role, partner, iceServers }: MatchFound) => {
				roomIdRef.current = roomId;
				dispatch({ type: "matched", roomId, partner });
				openPeer(iceServers, role === "initiator").catch(() => failRoom(roomId));
			},
			presence: ({ online: count }: { online: number }) => setOnline(count),
			"match:banned": () => {
				leaveRoom();
				dispatch({ type: "phase", phase: "banned" });
			},
			"match:ended": () => {
				leaveRoom();
				dispatch({ type: "phase", phase: "left" });
			},
			"rtc:signal": ({ roomId, ...signal }: PeerSignal) => {
				if (roomIdRef.current !== roomId) return;
				handleSignal(signal).catch(() => failRoom(roomId));
			},
			"chat:message": (message: Omit<ChatMessage, "fromSelf">) =>
				dispatch({ type: "message", message: { ...message, fromSelf: false } }),
			"friend:state": ({ friendshipId, state: friendState, name }: FriendStatePayload) =>
				dispatch({
					type: "friend-state",
					friend: { state: friendState, friendshipId, name },
				}),
			"friend:accepted": ({ friendshipId, name }: FriendAcceptedPayload) => {
				showToast(COPY.toasts.friendAccepted(name));
				dispatch({ type: "friend-accepted", friendshipId });
			},
		};

		Object.entries(listeners).forEach(([event, listener]) =>
			socket.on(event, listener as (...args: unknown[]) => void),
		);
		void connect();

		return () => {
			active = false;
			connectAttempt.current += 1;
			Object.entries(listeners).forEach(([event, listener]) =>
				socket.off(event, listener as (...args: unknown[]) => void),
			);
			socket.disconnect();
			leaveRoom();
			stopLocal();
		};
	}, [connect, handlePeerFailed, handleSignal, leaveRoom, openPeer, search, showToast, stopLocal]);

	useEffect(() => {
		if (state.phase !== "connecting") return;
		const timer = window.setTimeout(handlePeerFailed, PEER_CONNECT_TIMEOUT_MS);
		return () => window.clearTimeout(timer);
	}, [state.phase, state.roomId, handlePeerFailed]);

	const skip = useCallback(() => {
		if (getSocket().connected) search("match:next");
	}, [search]);

	const retry = useCallback(() => {
		if (state.phase === "blocked") void connect();
		else getSocket().connect();
	}, [connect, state.phase]);

	const applyFilters = useCallback(() => {
		const { preferences: current, isPremium: premium } = searchOptions.current;
		void setQuality(premium && current.hd);
		skip();
	}, [setQuality, skip]);

	const sendMessage = useCallback((text: string) => {
		const trimmed = text.trim().slice(0, MAX_CHAT_LENGTH);
		if (!trimmed || !roomIdRef.current) return;

		getSocket().emit("chat:message", { text: trimmed });
		dispatch({
			type: "message",
			message: { id: crypto.randomUUID(), text: trimmed, fromSelf: true },
		});
	}, []);

	const requestFriend = useCallback(() => {
		getSocket().emit("friend:request");
	}, []);

	const respondToFriend = useCallback(
		async (accept: boolean) => {
			const { friendshipId, name } = friendRef.current;
			if (!friendshipId) return;

			if (!(await api.respondToFriendRequest(friendshipId, accept))) {
				showToast(COPY.toasts.friendRespondFailed);
				return;
			}
			if (accept) {
				showToast(COPY.toasts.nowFriends(name ?? ""));
				dispatch({ type: "friend-accepted", friendshipId });
			} else {
				dispatch({ type: "friend-declined", friendshipId });
			}
		},
		[showToast],
	);

	const report = useCallback(
		(reason: ReportReason, block: boolean) => {
			getSocket()
				.timeout(REPORT_TIMEOUT_MS)
				.emit(
					"user:report",
					{ reason, block },
					(err: Error | null, result?: { ok: boolean }) => {
						if (err || !result?.ok) showToast(COPY.toasts.reportFailed);
						else showToast(block ? COPY.toasts.reportedAndBlocked : COPY.toasts.reported);
					},
				);
			skip();
		},
		[showToast, skip],
	);

	const value = useMemo<CallValue>(
		() => ({
			...state,
			online,
			localStream: peer.localStream,
			micOn: peer.micOn,
			camOn: peer.camOn,
			toggleMic: peer.toggleMic,
			toggleCam: peer.toggleCam,
			skip,
			retry,
			applyFilters,
			sendMessage,
			requestFriend,
			respondToFriend,
			report,
		}),
		[
			state,
			online,
			peer.localStream,
			peer.micOn,
			peer.camOn,
			peer.toggleMic,
			peer.toggleCam,
			skip,
			retry,
			applyFilters,
			sendMessage,
			requestFriend,
			respondToFriend,
			report,
		],
	);

	return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall() {
	const call = useContext(CallContext);
	if (!call) throw new Error("useCall must be used within a <CallProvider>");
	return call;
}
