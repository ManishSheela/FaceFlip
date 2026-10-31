"use client";

import type { ReactNode } from "react";
import { useEscapeKey } from "@/hooks/use-escape-key";

interface DrawerProps {
	label: string;
	onClose: () => void;
	children: ReactNode;
}

export function Drawer({ label, onClose, children }: DrawerProps) {
	useEscapeKey(onClose);

	return (
		<div
			className="fixed inset-0 z-40 bg-black/50"
			onClick={(event) => {
				if (event.target === event.currentTarget) onClose();
			}}
		>
			<aside
				role="dialog"
				aria-modal="true"
				aria-label={label}
				className="absolute inset-y-0 left-0 flex w-[88%] max-w-full animate-slide-in flex-col gap-3.5 overflow-auto bg-white p-6 text-ink sm:w-[340px]"
			>
				{children}
			</aside>
		</div>
	);
}
