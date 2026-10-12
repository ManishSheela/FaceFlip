import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/theme-provider";
import { SessionProvider } from "@/context/session-provider";
import { Toaster } from "@/components/layout/toaster";

export function AppProviders({ children }: { children: ReactNode }) {
	return (
		<ThemeProvider>
			<Toaster />
			<SessionProvider>{children}</SessionProvider>
		</ThemeProvider>
	);
}
