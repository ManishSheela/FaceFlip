"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AUDIO_CONSTRAINTS, VIDEO_CONSTRAINTS } from "@/constants";
import type { PeerSignal } from "@/types";

type OutgoingSignal = Omit<PeerSignal, "roomId">;

interface PeerCallbacks {
	onRemoteStream: (stream: MediaStream) => void;
	onConnected: () => void;
	onFailed: () => void;
	onSignal: (signal: OutgoingSignal) => void;
}

function videoConstraints(hd: boolean) {
	return hd ? VIDEO_CONSTRAINTS.hd : VIDEO_CONSTRAINTS.auto;
}

export function usePeerConnection(callbacks: PeerCallbacks) {
	const callbacksRef = useRef(callbacks);
	const peerRef = useRef<RTCPeerConnection | null>(null);
	const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);
	const localStreamRef = useRef<MediaStream | null>(null);
	const [localStream, setLocalStream] = useState<MediaStream | null>(null);
	const [micOn, setMicOn] = useState(true);
	const [camOn, setCamOn] = useState(true);

	useEffect(() => {
		callbacksRef.current = callbacks;
	});

	const stopLocal = useCallback(() => {
		localStreamRef.current?.getTracks().forEach((track) => track.stop());
		localStreamRef.current = null;
		setLocalStream(null);
	}, []);

	const startLocal = useCallback(async (hd: boolean, isCurrent: () => boolean) => {
		const stream = await navigator.mediaDevices.getUserMedia({
			video: videoConstraints(hd),
			audio: AUDIO_CONSTRAINTS,
		});
		if (!isCurrent()) {
			stream.getTracks().forEach((track) => track.stop());
			return false;
		}
		localStreamRef.current = stream;
		setLocalStream(stream);
		setMicOn(true);
		setCamOn(true);
		return true;
	}, []);

	const closePeer = useCallback(() => {
		const peer = peerRef.current;
		peerRef.current = null;
		pendingCandidates.current = [];
		peer?.close();
	}, []);

	const openPeer = useCallback(
		async (iceServers: RTCIceServer[], isInitiator: boolean) => {
			closePeer();
			const peer = new RTCPeerConnection({ iceServers });
			peerRef.current = peer;

			localStreamRef.current
				?.getTracks()
				.forEach((track) => peer.addTrack(track, localStreamRef.current as MediaStream));

			peer.ontrack = (event) => {
				if (peerRef.current === peer) {
					callbacksRef.current.onRemoteStream(event.streams[0]);
				}
			};
			peer.onicecandidate = (event) => {
				if (peerRef.current === peer && event.candidate) {
					callbacksRef.current.onSignal({ candidate: event.candidate.toJSON() });
				}
			};
			peer.onconnectionstatechange = () => {
				if (peerRef.current !== peer) return;
				if (peer.connectionState === "connected") callbacksRef.current.onConnected();
				if (peer.connectionState === "failed") callbacksRef.current.onFailed();
			};

			if (isInitiator) {
				await peer.setLocalDescription(await peer.createOffer());
				callbacksRef.current.onSignal({
					description: peer.localDescription?.toJSON(),
				});
			}
		},
		[closePeer],
	);

	const addCandidate = useCallback(
		(peer: RTCPeerConnection, candidate: RTCIceCandidateInit) =>
			peer
				.addIceCandidate(candidate)
				.catch((err) => console.warn("Ignored ICE candidate", err)),
		[],
	);

	const handleSignal = useCallback(
		async ({ description, candidate }: OutgoingSignal) => {
			const peer = peerRef.current;
			if (!peer) return;

			if (candidate) {
				if (peer.remoteDescription) await addCandidate(peer, candidate);
				else pendingCandidates.current.push(candidate);
				return;
			}
			if (!description) return;

			await peer.setRemoteDescription(description);
			const queued = pendingCandidates.current;
			pendingCandidates.current = [];
			await Promise.all(queued.map((item) => addCandidate(peer, item)));

			if (description.type === "offer") {
				await peer.setLocalDescription(await peer.createAnswer());
				callbacksRef.current.onSignal({
					description: peer.localDescription?.toJSON(),
				});
			}
		},
		[addCandidate],
	);

	const toggleMic = useCallback(() => {
		const track = localStreamRef.current?.getAudioTracks()[0];
		if (!track) return;
		track.enabled = !track.enabled;
		setMicOn(track.enabled);
	}, []);

	const toggleCam = useCallback(() => {
		const track = localStreamRef.current?.getVideoTracks()[0];
		if (!track) return;
		track.enabled = !track.enabled;
		setCamOn(track.enabled);
	}, []);

	const setQuality = useCallback(async (hd: boolean) => {
		await localStreamRef.current
			?.getVideoTracks()[0]
			?.applyConstraints(videoConstraints(hd));
	}, []);

	return {
		localStream,
		micOn,
		camOn,
		startLocal,
		stopLocal,
		openPeer,
		closePeer,
		handleSignal,
		toggleMic,
		toggleCam,
		setQuality,
	};
}
