"use client";

import { COPY } from "@/constants";
import { cn } from "@/lib/utils";
import { useStream } from "./use-stream";

interface SelfTileProps {
	stream: MediaStream | null;
	camOn: boolean;
	micOn: boolean;
}

function label(camOn: boolean, micOn: boolean) {
	if (!camOn) return COPY.chat.cameraOff;
	return micOn ? COPY.chat.you : COPY.chat.muted;
}

export function SelfTile({ stream, camOn, micOn }: SelfTileProps) {
	const videoRef = useStream(stream);

	return (
		<div
			className={cn(
				"absolute flex items-end overflow-hidden rounded-[18px] border-[3px] border-white bg-self-off p-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,.25)]",
				"right-5 top-[68px] z-[4] h-[124px] w-[92px] sm:h-[170px] sm:w-[130px]",
				"lg:left-5 lg:right-auto lg:h-[132px] lg:w-[200px]",
			)}
		>
			<video
				ref={videoRef}
				autoPlay
				playsInline
				muted
				className="absolute inset-0 h-full w-full scale-x-[-1] object-cover"
				style={{ visibility: camOn ? "visible" : "hidden" }}
			/>
			<span className="relative">{label(camOn, micOn)}</span>
		</div>
	);
}
