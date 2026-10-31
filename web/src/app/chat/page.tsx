"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { COPY, GUEST_NUDGE_AT_NEXT, ROUTES } from "@/constants";
import { CallProvider } from "@/context/call-provider";
import { useCall } from "@/context/call-provider";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { FiltersSheet } from "@/components/overlays/filters-sheet";
import { FriendsDrawer } from "@/components/overlays/friends-drawer";
import { NudgeDialog } from "@/components/overlays/nudge-dialog";
import { ReportSheet } from "@/components/overlays/report-sheet";
import { ChatPanel } from "@/components/chat/chat-panel";
import { ControlDock } from "@/components/chat/control-dock";
import { FriendRequestBanner } from "@/components/chat/friend-request-banner";
import { PartnerStage } from "@/components/chat/partner-stage";
import { StatusChip } from "@/components/chat/status-chip";
import { TopActions } from "@/components/chat/top-actions";
import { VideoTile } from "@/components/chat/video-tile";

type ChatOverlay = "filters" | "friends" | "nudge" | "report";

function ChatView() {
	const router = useRouter();
	const { user, isPremium } = useSession();
	const showToast = useToast();
	const call = useCall();
	const [chatOpen, setChatOpen] = useState(false);
	const [overlay, setOverlay] = useState<ChatOverlay | null>(null);
	const [swapRequested, setSwapRequested] = useState(false);
	const nextPresses = useRef(0);
	const connected = call.phase === "connected";
	const swapped = swapRequested && connected;
	const closeOverlay = () => setOverlay(null);

	const next = () => {
		nextPresses.current += 1;
		if (!user && nextPresses.current === GUEST_NUDGE_AT_NEXT) setOverlay("nudge");
		else call.skip();
	};

	const swapScreens = () => {
		if (connected) setSwapRequested((value) => !value);
	};

	const selfLabel = !call.camOn ? COPY.chat.cameraOff : call.micOn ? COPY.chat.you : COPY.chat.muted;

	const addFriend = () => {
		if (!connected) showToast(COPY.toasts.waitUntilConnected);
		else if (!call.partner?.signedIn) showToast(COPY.toasts.partnerGuest);
		else if (call.friend.state === "friends") showToast(COPY.toasts.alreadyFriend);
		else if (call.friend.state === "sent") showToast(COPY.toasts.requestSent);
		else call.requestFriend();
	};

	const openReport = () => {
		if (connected || call.phase === "left") setOverlay("report");
		else showToast(COPY.toasts.waitUntilConnected);
	};

	return (
		<main className="relative h-dvh overflow-hidden text-white">
			<PartnerStage
				phase={call.phase}
				stream={swapped ? call.localStream : call.remoteStream}
				mirror={swapped}
				muted={swapped}
				videoVisible={swapped ? call.camOn : connected}
				chatOpen={chatOpen}
				online={call.online}
				onRetry={call.retry}
				onHome={() => router.push(ROUTES.home)}
			/>

			<StatusChip phase={call.phase} partner={call.partner} />
			<TopActions
				friendsEnabled={isPremium}
				shiftedForChat={chatOpen}
				onFriends={() => setOverlay("friends")}
				onReport={openReport}
			/>
			<VideoTile
				stream={swapped ? call.remoteStream : call.localStream}
				label={swapped ? COPY.chat.stranger : selfLabel}
				mirror={!swapped}
				muted={!swapped}
				videoVisible={swapped || call.camOn}
				onSwap={swapScreens}
			/>

			{connected && call.friend.state === "incoming" && (
				<FriendRequestBanner
					name={call.friend.name ?? ""}
					onRespond={(accept) => void call.respondToFriend(accept)}
				/>
			)}

			<ControlDock
				micOn={call.micOn}
				camOn={call.camOn}
				chatOpen={chatOpen}
				isFriend={call.friend.state === "friends" || call.friend.state === "sent"}
				sidePanelOpen={chatOpen}
				friendsEnabled={isPremium}
				onToggleMic={call.toggleMic}
				onToggleCam={call.toggleCam}
				onToggleChat={() => setChatOpen((open) => !open)}
				onAddFriend={addFriend}
				onFilters={() => setOverlay("filters")}
				onStop={() => router.push(ROUTES.home)}
				onNext={next}
			/>

			{chatOpen && (
				<ChatPanel
					messages={call.messages}
					onSend={call.sendMessage}
					onClose={() => setChatOpen(false)}
				/>
			)}

			{overlay === "filters" && (
				<FiltersSheet
					applyLabel={COPY.filters.applyInChat}
					onApply={() => {
						closeOverlay();
						call.applyFilters();
					}}
					onClose={closeOverlay}
				/>
			)}
			{overlay === "friends" && <FriendsDrawer onClose={closeOverlay} />}
			{overlay === "report" && (
				<ReportSheet
					onSubmit={(reason, block) => {
						closeOverlay();
						call.report(reason, block);
					}}
					onClose={closeOverlay}
				/>
			)}
			{overlay === "nudge" && (
				<NudgeDialog
					onCreateAccount={() => router.push(ROUTES.login)}
					onDismiss={() => {
						closeOverlay();
						call.skip();
					}}
				/>
			)}
		</main>
	);
}

export default function ChatPage() {
	const router = useRouter();
	const { ageConfirmed } = useSession();

	useEffect(() => {
		if (!ageConfirmed) router.replace(ROUTES.home);
	}, [ageConfirmed, router]);

	if (!ageConfirmed) return null;

	return (
		<CallProvider>
			<ChatView />
		</CallProvider>
	);
}
