import { Mic, Video } from "lucide-react";
import { cn } from "@/lib/utils";

function Silhouette({ compact }: { compact?: boolean }) {
	return (
		<div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
			<span
				className={cn("silhouette rounded-full", compact ? "h-9 w-9" : "h-24 w-24")}
			/>
			<span
				className={cn(
					"silhouette -mt-1 rounded-t-[999px]",
					compact ? "h-9 w-16" : "h-36 w-56",
				)}
			/>
		</div>
	);
}

const CONTROL_BUTTON =
	"flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md";

export function HeroPreview() {
	return (
		<div aria-hidden className="relative mx-auto w-full max-w-[440px]">
			<div className="bg-brand-gradient absolute -inset-5 rounded-[40px] opacity-30 blur-3xl" />

			<div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-call-bg shadow-elev-lg">
				<div className="preview-tile-partner absolute inset-0">
					<Silhouette />
				</div>

				<span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
					<span className="h-2 w-2 rounded-full bg-green" />
					Connected
				</span>

				<div className="preview-tile-self absolute right-4 top-4 h-32 w-24 overflow-hidden rounded-2xl border border-white/20 shadow-elev-md">
					<Silhouette compact />
				</div>

				<div className="absolute bottom-24 left-4 max-w-[70%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm font-medium text-call-bg shadow-elev-md">
					Hey, nice to meet you!
				</div>

				<div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
					<span className={CONTROL_BUTTON}>
						<Mic className="h-[18px] w-[18px]" strokeWidth={2} />
					</span>
					<span className="bg-brand-gradient flex h-12 items-center rounded-full px-6 font-heading text-sm font-semibold text-white shadow-elev-cta">
						Flip again
					</span>
					<span className={CONTROL_BUTTON}>
						<Video className="h-[18px] w-[18px]" strokeWidth={2} />
					</span>
				</div>
			</div>
		</div>
	);
}
