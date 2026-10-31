import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { APP_NAME } from "@/constants";
import { SessionProvider } from "@/context/session-provider";
import { ReferralCapture } from "@/components/referral-capture";
import { ToastProvider } from "@/context/toast-provider";

const jakarta = Plus_Jakarta_Sans({
	subsets: ["latin"],
	weight: ["400", "500", "600", "700", "800"],
	variable: "--font-jakarta",
	display: "swap",
});

export const metadata: Metadata = {
	title: `${APP_NAME} — Free random video chat`,
	description: "Meet someone new. Free video chat with a stranger.",
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className={jakarta.variable}>
			<body>
				<ToastProvider>
					<SessionProvider>
						<ReferralCapture />
						{children}
					</SessionProvider>
				</ToastProvider>
			</body>
		</html>
	);
}
