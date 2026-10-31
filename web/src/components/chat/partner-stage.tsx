"use client";

import { useEffect, useState } from "react";
import { COPY, IDLE_STAGE_BACKGROUND, LONELY_SEARCH_AFTER_MS } from "@/constants";
import { shareInvite } from "@/lib/invite";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { CallPhase } from "@/types";
import { useStream } from "./use-stream";

interface PartnerStageProps {
	phase: CallPhase;
	stream: MediaStream | null;
	mirror: boolean;
	muted: boolean;
	videoVisible: boolean;
	chatOpen: boolean;
	online: number;
	onRetry: () => void;
	onHome: () => void;
}

const HEADING = "m-0 text-[28px] font-extrabold tracking-[-0.035em] sm:text-4xl";
const CENTERED = "relative flex flex-col items-center gap-2.5 px-5 text-center";

function Radar({ title, subtitle }: { title: string; subtitle: string }) {
	return (
		<div className={CENTERED}>
			<div className="relative mb-[22px] h-[110px] w-[110px]">
				<span className="absolute inset-0 animate-ring rounded-full border-2 border-white" />
				<span className="absolute inset-0 animate-ring-late rounded-full border-2 border-white" />
				<span className="absolute inset-[33px] rounded-[22px] bg-lime" />
			</div>
			<h2 className={HEADING}>{title}</h2>
			<p className="m-0 text-[15px] opacity-75">{subtitle}</p>
		</div>
	);
}

function SearchingNotice({ online }: { online: number }) {
	const showToast = useToast();
	const { user } = useSession();
	const [waitedLong, setWaitedLong] = useState(false);

	useEffect(() => {
		const timer = window.setTimeout(() => setWaitedLong(true), LONELY_SEARCH_AFTER_MS);
		return () => window.clearTimeout(timer);
	}, []);

	const invite = async () => {
		if ((await shareInvite(user?.referral)) === "copied") showToast(COPY.chat.inviteCopied);
	};

	if (!waitedLong || online > 2) {
		return (
			<Radar
				title={COPY.chat.searching}
				subtitle={online > 1 ? COPY.chat.onlineNow(online) : COPY.chat.searchingSub}
			/>
		);
	}

	return (
		<div className={CENTERED}>
			<h2 className={HEADING}>{COPY.chat.lonelyTitle}</h2>
			<p className="m-0 max-w-sm text-[15px] opacity-75">{COPY.chat.lonelySub}</p>
			{/* Live hour hint (disabled)
			<p className="m-0 max-w-sm text-[15px] opacity-75">
				{COPY.chat.lonelyLive(LIVE_HOUR.label)}
			</p>
			*/}
			{user && (
				<p className="m-0 max-w-sm text-sm font-semibold text-lime">
					{COPY.landing.referralTitle(user.referral.rewardHours)}
				</p>
			)}
			<Button variant="lime" size="md" className="mt-2.5" onClick={() => void invite()}>
				{COPY.chat.invite}
			</Button>
		</div>
	);
}

function ProblemNotice({
	title,
	subtitle,
	action,
	onAction,
}: {
	title: string;
	subtitle: string;
	action: string;
	onAction: () => void;
}) {
	return (
		<div className={CENTERED}>
			<span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger text-[22px] font-extrabold">
				!
			</span>
			<h2 className={HEADING}>{title}</h2>
			<p className="m-0 max-w-sm text-[15px] opacity-75">{subtitle}</p>
			<Button variant="lime" size="md" className="mt-2.5" onClick={onAction}>
				{action}
			</Button>
		</div>
	);
}

export function PartnerStage({ phase, stream, mirror, muted, videoVisible, chatOpen, online, onRetry, onHome }: PartnerStageProps) {
	const videoRef = useStream(stream);

	return (
		<div
			className={cn(
				"absolute inset-0 flex items-center justify-center text-white",
				chatOpen && "max-lg:bottom-[46%] lg:right-[360px]",
			)}
			style={{ background: IDLE_STAGE_BACKGROUND }}
		>
			<video
				ref={videoRef}
				autoPlay
				playsInline
				muted={muted}
				className={cn("absolute inset-0 h-full w-full object-cover", mirror && "scale-x-[-1]")}
				style={{ visibility: videoVisible ? "visible" : "hidden" }}
			/>

			{phase === "media" && (
				<Radar title={COPY.chat.mediaTitle} subtitle={COPY.chat.mediaSub} />
			)}
			{phase === "searching" && <SearchingNotice online={online} />}
			{phase === "connecting" && (
				<Radar title={COPY.chat.found} subtitle={COPY.chat.connectingSub} />
			)}
			{phase === "blocked" && (
				<ProblemNotice
					title={COPY.chat.blockedTitle}
					subtitle={COPY.chat.blockedSub}
					action={COPY.chat.tryAgain}
					onAction={onRetry}
				/>
			)}
			{phase === "banned" && (
				<ProblemNotice
					title={COPY.chat.bannedTitle}
					subtitle={COPY.chat.bannedSub}
					action={COPY.chat.goHome}
					onAction={onHome}
				/>
			)}
			{phase === "offline" && (
				<ProblemNotice
					title={COPY.chat.connectionLost}
					subtitle={COPY.chat.connectionLostSub}
					action={COPY.chat.reconnect}
					onAction={onRetry}
				/>
			)}
			{phase === "left" && (
				<p className="relative m-0 rounded-[20px] bg-black/45 px-6 py-3.5 text-base font-semibold">
					{COPY.chat.partnerLeft}
				</p>
			)}
		</div>
	);
}
