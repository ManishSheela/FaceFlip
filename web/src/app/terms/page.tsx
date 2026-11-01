import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
	return (
		<LegalPage title="Terms of Use" updated="31 October 2026">
			<p>
				By using newfaces you agree to these terms. newfaces connects you by live video and text
				with other users. We do not control what users say or show.
			</p>

			<h2>Who can use newfaces</h2>
			<ul>
				<li>You must be 18 or older. If you are under 18, do not use the service.</li>
				<li>You are responsible for everything that happens on your account or device.</li>
			</ul>

			<h2>Community rules</h2>
			<ul>
				<li>No nudity or sexual content.</li>
				<li>No harassment, threats, hate or bullying.</li>
				<li>No sharing of personal information, yours or anyone else&apos;s.</li>
				<li>No recording, screenshotting or sharing another person&apos;s video without consent.</li>
				<li>No spam, advertising, scams or illegal activity.</li>
			</ul>

			<h2>Reports and bans</h2>
			<p>
				You can report or block anyone you meet. We may suspend or ban accounts and devices that
				break these rules or are reported by several different users, with or without notice.
			</p>

			<h2>Video and chat</h2>
			<p>
				Video and audio are sent directly between browsers and are not recorded or stored by
				newfaces. Text chat messages are passed through our server to your partner and are not
				stored. When you report a conversation, the reason, the time and the last 30 messages are saved for review and the messages are deleted after 30 days.
			</p>

			<h2>No warranty</h2>
			<p>
				The service is provided as is. We do not guarantee availability, and we are not
				responsible for the conduct of other users. Use your judgement and end any conversation
				that makes you uncomfortable.
			</p>

			<h2>Contact</h2>
			<p>Questions or reports about abuse: use the contact address published on our website.</p>
		</LegalPage>
	);
}
