"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { useStream } from "./use-stream";

interface VideoTileProps {
	stream: MediaStream | null;
	label: string;
	mirror: boolean;
	muted: boolean;
	videoVisible: boolean;
	onSwap: () => void;
}

interface Position {
	left: number;
	top: number;
}

const DRAG_THRESHOLD = 5;

export function VideoTile({ stream, label, mirror, muted, videoVisible, onSwap }: VideoTileProps) {
	const videoRef = useStream(stream);
	const tileRef = useRef<HTMLDivElement>(null);
	const drag = useRef<{ pointerX: number; pointerY: number; start: Position; moved: boolean } | null>(null);
	const [position, setPosition] = useState<Position | null>(null);

	useEffect(() => {
		const reset = () => setPosition(null);
		window.addEventListener("resize", reset);
		return () => window.removeEventListener("resize", reset);
	}, []);

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		const tile = tileRef.current;
		const area = tile?.offsetParent;
		if (!tile || !area) return;
		const tileBox = tile.getBoundingClientRect();
		const areaBox = area.getBoundingClientRect();
		drag.current = {
			pointerX: event.clientX,
			pointerY: event.clientY,
			start: { left: tileBox.left - areaBox.left, top: tileBox.top - areaBox.top },
			moved: false,
		};
		tile.setPointerCapture(event.pointerId);
	};

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const tile = tileRef.current;
		const area = tile?.offsetParent;
		if (!drag.current || !tile || !area) return;
		const dx = event.clientX - drag.current.pointerX;
		const dy = event.clientY - drag.current.pointerY;
		if (!drag.current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
		drag.current.moved = true;
		setPosition({
			left: Math.min(Math.max(0, drag.current.start.left + dx), area.clientWidth - tile.offsetWidth),
			top: Math.min(Math.max(0, drag.current.start.top + dy), area.clientHeight - tile.offsetHeight),
		});
	};

	const onPointerUp = () => {
		if (drag.current && !drag.current.moved) onSwap();
		drag.current = null;
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		onSwap();
	};

	return (
		<div
			ref={tileRef}
			role="button"
			tabIndex={0}
			aria-label="Switch video screens"
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={() => (drag.current = null)}
			onKeyDown={onKeyDown}
			className={cn(
				"absolute z-[4] flex cursor-grab touch-none select-none items-end overflow-hidden rounded-[18px] border-[3px] border-white bg-self-off p-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,.25)] active:cursor-grabbing",
				"h-[160px] w-[120px] sm:h-[220px] sm:w-[165px] lg:h-[190px] lg:w-[280px]",
				!position && "right-5 top-[68px] lg:left-5 lg:right-auto",
			)}
			style={position ?? undefined}
		>
			<video
				ref={videoRef}
				autoPlay
				playsInline
				muted={muted}
				className={cn("pointer-events-none absolute inset-0 h-full w-full object-cover", mirror && "scale-x-[-1]")}
				style={{ visibility: videoVisible ? "visible" : "hidden" }}
			/>
			<span className="relative">{label}</span>
		</div>
	);
}
