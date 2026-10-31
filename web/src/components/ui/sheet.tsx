"use client";

import type { ReactNode } from "react";
import { useEscapeKey } from "@/hooks/use-escape-key";
import { cn } from "@/lib/utils";

interface SheetProps {
	label: string;
	onClose: () => void;
	placement?: "sheet" | "center";
	children: ReactNode;
}

export function Sheet({
	label,
	onClose,
	placement = "sheet",
	children,
}: SheetProps) {
	useEscapeKey(onClose);

	const centered = placement === "center";

	return (
		<div
			className={cn(
				"fixed inset-0 z-40 flex justify-center bg-black/50",
				centered ? "items-center p-5" : "items-end sm:items-center",
			)}
			onClick={(event) => {
				if (event.target === event.currentTarget) onClose();
			}}
		>
			<div
				role="dialog"
				aria-modal="true"
				aria-label={label}
				className={cn(
					"max-h-full max-w-full overflow-auto bg-white text-ink",
					centered
						? "w-[380px] rounded-[28px] p-[30px]"
						: "w-full rounded-t-[28px] p-7 sm:w-[440px] sm:rounded-[28px]",
				)}
			>
				{children}
			</div>
		</div>
	);
}
