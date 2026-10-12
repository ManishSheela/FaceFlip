"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MEDIA_CONSTRAINTS, VIDEO_MAX_BITRATE_BPS } from "@/constants";
import { emitToServer } from "@/lib/socket";
import type { MediaErrorCode, MediaKind } from "@/types";

interface UseWebRtcOptions {
	onRemoteStream: (stream: MediaStream) => void;
	onFailed: () => void;
}

export function mediaErrorCode(err: unknown): MediaErrorCode {
	const name = err instanceof DOMException ? err.name : "";
	return name === "NotAllowedError" || name === "SecurityError"
		? "media-denied"
		: "media-unavailable";
}

async function capVideoBitrate(peer: RTCPeerConnection) {
	for (const sender of peer.getSenders()) {
		if (sender.track?.kind !== "video") continue;

		const params = sender.getParameters();
		if (!params.encodings?.length) continue;

		params.encodings = params.encodings.map((encoding) => ({
			...encoding,
			maxBitrate: VIDEO_MAX_BITRATE_BPS,
		}));
		await sender.setParameters(params);
	}
}

export function useWebRtc({ onRemoteStream, onFailed }: UseWebRtcOptions) {
	const peerRef = useRef<RTCPeerConnection | null>(null);
	const localStreamRef = useRef<MediaStream | null>(null);
	const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
	const callbacksRef = useRef({ onRemoteStream, onFailed });

	const [localStream, setLocalStream] = useState<MediaStream | null>(null);
	const [audioEnabled, setAudioEnabled] = useState(true);
	const [videoEnabled, setVideoEnabled] = useState(true);

	useEffect(() => {
		callbacksRef.current = { onRemoteStream, onFailed };
	});

	const startLocalStream = useCallback(async () => {
		if (localStreamRef.current) return;

		const stream = await navigator.mediaDevices.getUserMedia(MEDIA_CONSTRAINTS);
		localStreamRef.current = stream;
		setLocalStream(stream);
		setAudioEnabled(true);
		setVideoEnabled(true);
	}, []);

	const closePeer = useCallback(() => {
		peerRef.current?.close();
		peerRef.current = null;
		pendingCandidatesRef.current = [];
	}, []);

	const createPeer = useCallback((iceServers: RTCIceServer[]) => {
		peerRef.current?.close();
		pendingCandidatesRef.current = [];

		const peer = new RTCPeerConnection({ iceServers });
		peerRef.current = peer;

		peer.onicecandidate = (event) => {
			if (event.candidate) {
				emitToServer("rtc:ice-candidate", { candidate: event.candidate.toJSON() });
			}
		};

		peer.ontrack = (event) => {
			const [stream] = event.streams;
			if (stream && peer === peerRef.current) callbacksRef.current.onRemoteStream(stream);
		};

		peer.onconnectionstatechange = () => {
			if (peer !== peerRef.current) return;

			if (peer.connectionState === "connected") {
				capVideoBitrate(peer).catch((err) =>
					console.warn("Couldn't cap video bitrate", err),
				);
			}
			if (peer.connectionState === "failed") callbacksRef.current.onFailed();
		};

		const stream = localStreamRef.current;
		if (stream) {
			for (const track of stream.getTracks()) peer.addTrack(track, stream);
		}
		return peer;
	}, []);

	const flushCandidates = useCallback(async (peer: RTCPeerConnection) => {
		const queued = pendingCandidatesRef.current;
		pendingCandidatesRef.current = [];
		for (const candidate of queued) await peer.addIceCandidate(candidate);
	}, []);

	const createOffer = useCallback(
		async (iceServers: RTCIceServer[]) => {
			const peer = createPeer(iceServers);
			const offer = await peer.createOffer();
			if (peer !== peerRef.current) return;

			await peer.setLocalDescription(offer);
			emitToServer("rtc:offer", { sdp: peer.localDescription });
		},
		[createPeer],
	);

	const handleOffer = useCallback(
		async (sdp: RTCSessionDescriptionInit, iceServers: RTCIceServer[]) => {
			const peer = peerRef.current ?? createPeer(iceServers);

			await peer.setRemoteDescription(sdp);
			const answer = await peer.createAnswer();
			if (peer !== peerRef.current) return;

			await peer.setLocalDescription(answer);
			emitToServer("rtc:answer", { sdp: peer.localDescription });
			await flushCandidates(peer);
		},
		[createPeer, flushCandidates],
	);

	const handleAnswer = useCallback(
		async (sdp: RTCSessionDescriptionInit) => {
			const peer = peerRef.current;
			if (!peer) return;

			await peer.setRemoteDescription(sdp);
			await flushCandidates(peer);
		},
		[flushCandidates],
	);

	const handleIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
		const peer = peerRef.current;
		if (!peer?.remoteDescription) {
			pendingCandidatesRef.current.push(candidate);
			return;
		}

		try {
			await peer.addIceCandidate(candidate);
		} catch (err) {
			console.warn("ICE candidate rejected", err);
		}
	}, []);

	const toggleTrack = useCallback((kind: MediaKind) => {
		const stream = localStreamRef.current;
		const tracks = kind === "audio" ? stream?.getAudioTracks() : stream?.getVideoTracks();
		if (!tracks?.length) return;

		const enabled = !tracks.every((track) => track.enabled);
		for (const track of tracks) track.enabled = enabled;

		if (kind === "audio") setAudioEnabled(enabled);
		else setVideoEnabled(enabled);
		emitToServer("rtc:media-toggle", { kind, enabled });
	}, []);

	useEffect(() => {
		return () => {
			peerRef.current?.close();
			peerRef.current = null;
			localStreamRef.current?.getTracks().forEach((track) => track.stop());
			localStreamRef.current = null;
		};
	}, []);

	return {
		localStream,
		audioEnabled,
		videoEnabled,
		startLocalStream,
		createOffer,
		handleOffer,
		handleAnswer,
		handleIceCandidate,
		closePeer,
		toggleAudio: useCallback(() => toggleTrack("audio"), [toggleTrack]),
		toggleVideo: useCallback(() => toggleTrack("video"), [toggleTrack]),
	};
}
