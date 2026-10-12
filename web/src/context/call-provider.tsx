"use client";

import {
	createContext,
	useCallback,
	useEffect,
	useMemo,
	useReducer,
	useRef,
	type ReactNode,
} from "react";
import { toast } from "sonner";
import {
	GENDER_TO_SOCKET,
	MATCH_END_MESSAGES,
	MAX_CHAT_LENGTH,
	PEER_CONNECT_TIMEOUT_MS,
	PEER_CONNECTION_FAILED_MESSAGE,
} from "@/constants";
import { useSession } from "@/hooks/use-session";
import { useSocketConnection } from "@/hooks/use-socket";
import { mediaErrorCode, useWebRtc } from "@/hooks/use-webrtc";
import { emitToServer } from "@/lib/socket";
import type {
	CallPhase,
	CallRole,
	MatchEndReason,
	MatchFound,
	MediaErrorCode,
	MediaKind,
	MediaState,
	PartnerMedia,
	ReportReason,
	SearchStatus,
	SocketGender,
	StrangerMessage,
} from "@/types";

interface CallState {
	phase: CallPhase;
	roomId: string | null;
	media: MediaState;
	mediaError: MediaErrorCode | null;
	partnerGender: SocketGender | null;
	remoteStream: MediaStream | null;
	partnerMedia: PartnerMedia;
	messages: StrangerMessage[];
	partnerTyping: boolean;
	search: SearchStatus;
}

type CallAction =
	| { type: "media-requested" }
	| { type: "media-ready" }
	| { type: "media-failed"; error: MediaErrorCode }
	| { type: "searching" }
	| { type: "search-status"; search: SearchStatus }
	| { type: "matched"; roomId: string; partnerGender: SocketGender }
	| { type: "connected"; stream: MediaStream }
	| { type: "partner-media"; kind: MediaKind; enabled: boolean }
	| { type: "message"; message: StrangerMessage }
	| { type: "partner-typing"; isTyping: boolean }
	| { type: "offline" };

const FULL_MEDIA: PartnerMedia = { audio: true, video: true };
const EMPTY_SEARCH: SearchStatus = { position: 0, waiting: 0, online: 0 };

const EMPTY_ROOM = {
	roomId: null,
	partnerGender: null,
	remoteStream: null,
	partnerMedia: FULL_MEDIA,
	messages: [],
	partnerTyping: false,
} satisfies Partial<CallState>;

const INITIAL_STATE: CallState = {
	...EMPTY_ROOM,
	phase: "idle",
	media: "idle",
	mediaError: null,
	search: EMPTY_SEARCH,
};

function callReducer(state: CallState, action: CallAction): CallState {
	switch (action.type) {
		case "media-requested":
			return { ...state, media: "requesting", mediaError: null };
		case "media-ready":
			return { ...state, media: "ready" };
		case "media-failed":
			return { ...state, media: "error", mediaError: action.error };
		case "searching":
			return { ...state, ...EMPTY_ROOM, phase: "searching" };
		case "search-status":
			return state.phase === "searching" ? { ...state, search: action.search } : state;
		case "matched":
			return {
				...state,
				...EMPTY_ROOM,
				phase: "matched",
				roomId: action.roomId,
				partnerGender: action.partnerGender,
			};
		case "connected":
			return state.phase === "matched"
				? { ...state, phase: "connected", remoteStream: action.stream }
				: state;
		case "partner-media":
			return {
				...state,
				partnerMedia: { ...state.partnerMedia, [action.kind]: action.enabled },
			};
		case "message":
			return {
				...state,
				messages: [...state.messages, action.message],
				partnerTyping: action.message.fromSelf ? state.partnerTyping : false,
			};
		case "partner-typing":
			return { ...state, partnerTyping: action.isTyping };
		case "offline":
			return { ...state, ...EMPTY_ROOM, phase: "idle", search: EMPTY_SEARCH };
	}
}

export interface CallValue extends CallState {
	isConnected: boolean;
	localStream: MediaStream | null;
	audioEnabled: boolean;
	videoEnabled: boolean;
	requestMedia: () => Promise<void>;
	skip: () => void;
	sendMessage: (text: string) => void;
	sendTyping: (isTyping: boolean) => void;
	toggleAudio: () => void;
	toggleVideo: () => void;
	reportUser: (reason: ReportReason) => void;
	blockAndSkip: () => void;
}

export const CallContext = createContext<CallValue | null>(null);

interface ActiveRoom {
	role: CallRole;
	iceServers: RTCIceServer[];
}

export function CallProvider({ children }: { children: ReactNode }) {
	const { userGender } = useSession();
	const [state, dispatch] = useReducer(callReducer, INITIAL_STATE);
	const roomRef = useRef<ActiveRoom | null>(null);
	const genderRef = useRef<SocketGender>(GENDER_TO_SOCKET.random);

	useEffect(() => {
		genderRef.current = GENDER_TO_SOCKET[userGender ?? "random"];
	}, [userGender]);

	const peerFailedRef = useRef<() => void>(() => {});

	const webrtc = useWebRtc({
		onRemoteStream: (stream) => dispatch({ type: "connected", stream }),
		onFailed: () => peerFailedRef.current(),
	});
	const { closePeer, createOffer, handleOffer, handleAnswer, handleIceCandidate } =
		webrtc;

	const leaveRoom = useCallback(() => {
		roomRef.current = null;
		closePeer();
	}, [closePeer]);

	const searchAgain = useCallback(
		(event: "match:find" | "match:skip") => {
			leaveRoom();
			dispatch({ type: "searching" });
			emitToServer(event, { gender: genderRef.current });
		},
		[leaveRoom],
	);

	const handlePeerFailed = useCallback(() => {
		if (!roomRef.current) return;
		toast(PEER_CONNECTION_FAILED_MESSAGE);
		searchAgain("match:skip");
	}, [searchAgain]);

	useEffect(() => {
		peerFailedRef.current = handlePeerFailed;
	}, [handlePeerFailed]);

	const { isConnected } = useSocketConnection({
		"match:searching": (search: SearchStatus) =>
			dispatch({ type: "search-status", search }),

		"match:found": (match: MatchFound) => {
			leaveRoom();
			roomRef.current = { role: match.role, iceServers: match.iceServers };
			dispatch({
				type: "matched",
				roomId: match.roomId,
				partnerGender: match.partner.gender,
			});
			if (match.role === "initiator") {
				createOffer(match.iceServers).catch(handlePeerFailed);
			}
		},

		"match:ended": ({ reason }: { reason: MatchEndReason }) => {
			toast(MATCH_END_MESSAGES[reason] ?? MATCH_END_MESSAGES["partner-left"]);
			searchAgain("match:find");
		},

		"rtc:offer": ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
			const room = roomRef.current;
			if (room) handleOffer(sdp, room.iceServers).catch(handlePeerFailed);
		},

		"rtc:answer": ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
			if (roomRef.current) handleAnswer(sdp).catch(handlePeerFailed);
		},

		"rtc:ice-candidate": ({ candidate }: { candidate: RTCIceCandidateInit }) => {
			if (roomRef.current) void handleIceCandidate(candidate);
		},

		"rtc:media-toggle": ({ kind, enabled }: { kind: MediaKind; enabled: boolean }) =>
			dispatch({ type: "partner-media", kind, enabled }),

		"chat:message": (message: Omit<StrangerMessage, "fromSelf">) =>
			dispatch({ type: "message", message: { ...message, fromSelf: false } }),

		"chat:typing": ({ isTyping }: { isTyping: boolean }) =>
			dispatch({ type: "partner-typing", isTyping }),
	});

	const readyToMatch = isConnected && state.media === "ready";

	useEffect(() => {
		if (!readyToMatch) return;
		searchAgain("match:find");
		return () => {
			leaveRoom();
			dispatch({ type: "offline" });
		};
	}, [readyToMatch, searchAgain, leaveRoom]);

	useEffect(() => {
		if (state.phase !== "matched") return;
		const timer = setTimeout(handlePeerFailed, PEER_CONNECT_TIMEOUT_MS);
		return () => clearTimeout(timer);
	}, [state.phase, state.roomId, handlePeerFailed]);

	const { startLocalStream } = webrtc;
	const requestMedia = useCallback(async () => {
		dispatch({ type: "media-requested" });
		try {
			await startLocalStream();
			dispatch({ type: "media-ready" });
		} catch (err) {
			dispatch({ type: "media-failed", error: mediaErrorCode(err) });
		}
	}, [startLocalStream]);

	const skip = useCallback(() => searchAgain("match:skip"), [searchAgain]);

	const sendMessage = useCallback((text: string) => {
		const trimmed = text.trim().slice(0, MAX_CHAT_LENGTH);
		if (!trimmed || !roomRef.current) return;

		emitToServer("chat:message", { text: trimmed });
		dispatch({
			type: "message",
			message: {
				id: crypto.randomUUID(),
				text: trimmed,
				timestamp: Date.now(),
				fromSelf: true,
			},
		});
	}, []);

	const sendTyping = useCallback((isTyping: boolean) => {
		if (roomRef.current) emitToServer("chat:typing", { isTyping });
	}, []);

	const reportUser = useCallback(
		(reason: ReportReason) => emitToServer("user:report", { reason }),
		[],
	);

	const blockAndSkip = useCallback(() => emitToServer("user:block-and-skip"), []);

	const value = useMemo<CallValue>(
		() => ({
			...state,
			isConnected,
			localStream: webrtc.localStream,
			audioEnabled: webrtc.audioEnabled,
			videoEnabled: webrtc.videoEnabled,
			toggleAudio: webrtc.toggleAudio,
			toggleVideo: webrtc.toggleVideo,
			requestMedia,
			skip,
			sendMessage,
			sendTyping,
			reportUser,
			blockAndSkip,
		}),
		[
			state,
			isConnected,
			webrtc.localStream,
			webrtc.audioEnabled,
			webrtc.videoEnabled,
			webrtc.toggleAudio,
			webrtc.toggleVideo,
			requestMedia,
			skip,
			sendMessage,
			sendTyping,
			reportUser,
			blockAndSkip,
		],
	);

	return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}
