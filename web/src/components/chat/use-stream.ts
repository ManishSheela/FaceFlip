"use client";

import { useEffect, useRef } from "react";

export function useStream(stream: MediaStream | null) {
	const ref = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		element.srcObject = stream;
		return () => {
			element.srcObject = null;
		};
	}, [stream]);

	return ref;
}
