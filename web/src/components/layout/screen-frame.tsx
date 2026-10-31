import type { ReactNode } from "react";
import { Container } from "./container";
import { Stickers } from "./stickers";

export function ScreenFrame({ children }: { children: ReactNode }) {
	return (
		<div className="flex min-h-dvh flex-col overflow-hidden bg-brand px-5 py-6 text-cream sm:px-12">
			<Container className="relative flex flex-1 flex-col">
				<Stickers layout="columns" />
				<div className="relative z-10 flex flex-1 flex-col">{children}</div>
			</Container>
		</div>
	);
}
