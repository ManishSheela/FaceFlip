"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { TOAST_DURATION_MS } from "@/constants";

const ToastContext = createContext<((message: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
	const [message, setMessage] = useState<string | null>(null);
	const timer = useRef<number | null>(null);

	const showToast = useCallback((next: string) => {
		setMessage(next);
		if (timer.current) window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setMessage(null), TOAST_DURATION_MS);
	}, []);

	useEffect(
		() => () => {
			if (timer.current) window.clearTimeout(timer.current);
		},
		[],
	);

	return (
		<ToastContext.Provider value={showToast}>
			{children}
			{message && (
				<div
					role="status"
					className="fixed left-1/2 top-5 z-50 -translate-x-1/2 whitespace-nowrap rounded-[20px] bg-[#111] px-5 py-2.5 text-sm font-semibold text-white"
				>
					{message}
				</div>
			)}
		</ToastContext.Provider>
	);
}

export function useToast() {
	const toast = useContext(ToastContext);
	if (!toast) throw new Error("useToast must be used within a <ToastProvider>");
	return toast;
}
