import { CallProvider } from "@/context/call-provider";

export default function CallLayout({ children }: { children: React.ReactNode }) {
	return <CallProvider>{children}</CallProvider>;
}
