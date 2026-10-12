import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CenteredScreenProps {
	children: ReactNode;
	maxWidth?: number;
	className?: string;
	background?: boolean;
}

export function CenteredScreen({
	children,
	maxWidth = 440,
	className,
	background = false,
}: CenteredScreenProps) {
	return (
		<div className="relative flex flex-1 overflow-hidden">
			{background && (
				<div
					aria-hidden
					className="page-backdrop pointer-events-none absolute inset-x-0 top-0 h-[600px]"
				/>
			)}
			<section
				className={cn(
					"relative z-10 mx-auto w-full animate-fade-slide-in px-3.5 py-5",
					"flex flex-1 flex-col justify-center",
					className,
				)}
				style={{ maxWidth }}
			>
				{children}
			</section>
		</div>
	);
}
