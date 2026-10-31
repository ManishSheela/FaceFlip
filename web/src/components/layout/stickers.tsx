import {
	STICKER_COLUMN_JITTER_X,
	STICKER_COLUMN_LEFT_X,
	STICKER_COLUMN_RIGHT_X,
	STICKER_COLUMN_START_Y,
	STICKER_COLUMN_STEP_Y,
	STICKER_EDGE_Y,
	STICKER_SCALE,
	STICKERS,
} from "@/constants/stickers";
import { cn } from "@/lib/utils";
import type { StickerShape } from "@/types";

const SHAPE_RADIUS: Record<StickerShape, string> = {
	circle: "50%",
	square: "18px",
	pill: "28px",
};

interface StickersProps {
	layout: "scatter" | "columns";
}

export function Stickers({ layout }: StickersProps) {
	return (
		<div
			aria-hidden
			className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
		>
			{STICKERS.map((sticker, index) => {
				const nearBottom = sticker.y >= STICKER_EDGE_Y;
				const columns = layout === "columns";
				const x = columns
					? (index % 2 ? STICKER_COLUMN_RIGHT_X : STICKER_COLUMN_LEFT_X) +
						(index % 3) * STICKER_COLUMN_JITTER_X
					: sticker.x;
				const y = columns
					? STICKER_COLUMN_START_Y + Math.floor(index / 2) * STICKER_COLUMN_STEP_Y
					: sticker.y;

				return (
					<div
						key={`${sticker.text}-${index}`}
						className={cn(
							"absolute box-border flex items-center justify-center border-4 border-white font-extrabold tracking-[-0.02em] text-[#14131a] shadow-[0_3px_8px_rgba(0,0,0,.08)]",
							columns ? "max-lg:hidden" : !nearBottom && "max-sm:hidden",
						)}
						style={{
							left: `${x}%`,
							top: `${y}%`,
							minWidth: Math.round(sticker.size * STICKER_SCALE),
							height: Math.round(sticker.size * STICKER_SCALE),
							padding: sticker.shape === "pill" ? "0 18px" : 0,
							borderRadius: SHAPE_RADIUS[sticker.shape],
							background: sticker.background,
							transform: `rotate(${sticker.rotate}deg)`,
							fontSize: sticker.text.length > 2 ? 16 : 20,
						}}
					>
						{sticker.text}
					</div>
				);
			})}
		</div>
	);
}
