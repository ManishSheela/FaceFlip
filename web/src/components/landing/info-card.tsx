import { cn } from "@/lib/utils";
import type { LandingCardContent } from "@/constants/landing";

interface InfoCardProps extends LandingCardContent {
	step?: number;
}

export function InfoCard({ icon: Icon, title, body, highlight, step }: InfoCardProps) {
	return (
		<div
			className={cn(
				"flex flex-col gap-3 rounded-2xl border p-6 text-left shadow-elev-sm transition-transform hover:-translate-y-0.5",
				highlight
					? "border-amber/40 bg-amber-tint"
					: "border-divider bg-surface",
			)}
		>
			<div className="flex items-center justify-between">
				<span
					className={cn(
						"flex h-11 w-11 items-center justify-center rounded-xl",
						highlight ? "bg-amber/25 text-amber" : "bg-accent-100 text-accent",
					)}
				>
					<Icon className="h-5 w-5" strokeWidth={1.8} />
				</span>
				{step !== undefined && (
					<span className="font-heading text-3xl font-semibold text-muted">
						{String(step).padStart(2, "0")}
					</span>
				)}
			</div>
			<h3 className="m-0 text-xl">{title}</h3>
			<p className="text-muted m-0 text-sm leading-relaxed">{body}</p>
		</div>
	);
}
