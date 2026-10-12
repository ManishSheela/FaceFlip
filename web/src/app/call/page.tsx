"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Video, VideoOff } from "lucide-react";
import { MEDIA_ERROR_MESSAGES, ROUTES } from "@/constants";
import { useCall } from "@/hooks/use-call";
import { useSession, useSessionActions } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { CornerBrackets } from "@/components/blueprint/corner-brackets";
import { EndCallDialog } from "@/components/dialogs/end-call-dialog";
import { PremiumGateDialog } from "@/components/dialogs/premium-gate-dialog";
import { ReportDialog } from "@/components/dialogs/report-dialog";
import { VideoCallPanels } from "./_components/video-call-panels";
import { CallControlBar } from "./_components/call-control-bar";
import { ChatWithFilter } from "./_components/chat-with-filter";
import { StrangerChatPanel } from "./_components/stranger-chat-panel";

export default function CallPage() {
	const router = useRouter();
	const { isAuthenticated, genderPref, isPremium } = useSession();
	const { setGenderPref } = useSessionActions();
	const call = useCall();

	const [endOpen, setEndOpen] = useState(false);
	const [reportOpen, setReportOpen] = useState(false);
	const [gateOpen, setGateOpen] = useState(false);
	const [chatOpen, setChatOpen] = useState(false);
	const [readCount, setReadCount] = useState(0);

	const messageCount = call.messages.length;
	const unreadCount = Math.max(messageCount - readCount, 0);

	useEffect(() => {
		if (chatOpen || messageCount === 0) setReadCount(messageCount);
	}, [chatOpen, messageCount]);

	const leave = () => router.push(ROUTES.landing);

	if (call.media === "error") {
		return (
			<section className="flex flex-1 animate-fade-slide-in items-center justify-center bg-call-bg p-5">
				<div className="flex max-w-[420px] flex-col items-center gap-3.5 rounded-lg border border-call-divider bg-call-panel p-5 text-center">
					<VideoOff className="h-8 w-8 text-accent" strokeWidth={1.5} />
					<h3 className="m-0 text-lg text-white">Camera unavailable</h3>
					<p className="m-0 text-sm text-call-muted">
						{call.mediaError ? MEDIA_ERROR_MESSAGES[call.mediaError] : ""}
					</p>
					<div className="flex gap-2.5">
						<Button variant="primary" onClick={() => void call.requestMedia()}>
							Try again
						</Button>
						<Button
							variant="secondary"
							className="border-call-divider text-white hover:bg-white/10"
							onClick={leave}
						>
							Leave
						</Button>
					</div>
				</div>
			</section>
		);
	}

	const statusText = !call.isConnected
		? "Connecting to server…"
		: call.phase === "matched"
			? "Connecting…"
			: "Looking for your next flip…";

	return (
		<section className="relative flex min-h-[520px] flex-1 animate-fade-slide-in flex-col overflow-hidden bg-call-bg sm:flex-row">
			<VideoCallPanels
				partnerGender={call.partnerGender}
				camOn={call.videoEnabled}
				localStream={call.localStream}
				remoteStream={call.remoteStream}
				partnerMedia={call.partnerMedia}
				statusText={statusText}
			/>

			<button
				type="button"
				onClick={() => setEndOpen(true)}
				aria-label="Exit"
				className="absolute left-3.5 top-3.5 z-10 flex h-8 cursor-pointer items-center gap-1.5 border border-white/10 bg-black/50 px-3 text-xs font-semibold text-white backdrop-blur-md"
			>
				<CornerBrackets size={5} color="var(--color-accent-400)" />
				<LogOut className="h-3.5 w-3.5 text-red" strokeWidth={2.2} />
				Exit
			</button>

			{isAuthenticated && (
				<ChatWithFilter
					value={genderPref}
					isPremium={isPremium}
					onChange={setGenderPref}
					onLockedSelect={() => setGateOpen(true)}
				/>
			)}

			{call.media === "idle" && (
				<div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-call-bg/90 px-5 text-center backdrop-blur-sm">
					<Video className="h-7 w-7 text-accent" strokeWidth={1.5} />
					<p className="m-0 text-sm font-medium text-white">
						Camera & microphone access needed
					</p>
					<p className="m-0 max-w-[280px] text-xs text-call-muted">
						We only ask your browser for access once you allow it here.
					</p>
					<Button variant="primary" onClick={() => void call.requestMedia()}>
						Allow camera & microphone
					</Button>
				</div>
			)}

			{call.media === "requesting" && (
				<div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-call-bg/90 backdrop-blur-sm">
					<Loader2 className="h-7 w-7 animate-spin text-accent" strokeWidth={1.5} />
					<p className="m-0 text-sm font-medium text-white">
						Allow camera and microphone
					</p>
					<p className="m-0 text-xs text-call-muted">
						We&apos;ll start matching once you&apos;re set up.
					</p>
				</div>
			)}

			{chatOpen && (
				<StrangerChatPanel
					messages={call.messages}
					partnerTyping={call.partnerTyping}
					onSend={call.sendMessage}
					onTyping={call.sendTyping}
				/>
			)}

			<CallControlBar
				micOn={call.audioEnabled}
				camOn={call.videoEnabled}
				chatOpen={chatOpen}
				unreadCount={unreadCount}
				onToggleChat={() => setChatOpen((open) => !open)}
				onToggleMic={call.toggleAudio}
				onToggleCam={call.toggleVideo}
				onNext={call.skip}
				onReport={() => setReportOpen(true)}
			/>

			<EndCallDialog
				open={endOpen}
				onOpenChange={setEndOpen}
				onConfirm={leave}
			/>
			<ReportDialog
				open={reportOpen}
				onOpenChange={setReportOpen}
				onSubmit={call.reportUser}
				onBlock={call.blockAndSkip}
			/>
			<PremiumGateDialog open={gateOpen} onOpenChange={setGateOpen} />
		</section>
	);
}
