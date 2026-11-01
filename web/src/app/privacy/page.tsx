import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
	return (
		<LegalPage title="Privacy Policy" updated="31 October 2026">
			<p>This explains what newfaces collects and why.</p>

			<h2>What we collect</h2>
			<ul>
				<li>
					<strong>Account details</strong> if you sign up: your email, a name derived from it or
					from Google, your chat preferences and a securely hashed password.
				</li>
				<li>
					<strong>Safety data:</strong> reports and blocks (who, why, when) and a hashed version
					of your IP address, used only to enforce bans and rate limits. We do not store your raw
					IP address.
				</li>
				<li>
					<strong>Waitlist email</strong> if you ask for a reminder.
				</li>
			</ul>

			<h2>What we do not store</h2>
			<ul>
				<li>Video and audio are sent directly between you and your partner and are not recorded.</li>
				<li>
					Text chat messages are relayed and not stored, with one exception: if someone reports
					a conversation, the last 30 messages are saved with the report so we can review it.
					They are deleted after 30 days.
				</li>
			</ul>

			<h2>Cookies</h2>
			<p>
				We use one cookie to keep you signed in. We do not use advertising or tracking cookies.
			</p>

			<h2>Sharing</h2>
			<p>
				We do not sell your data. Your partner sees your video, your chosen gender label and
				whether you are signed in. If you use Google sign-in, Google shares your email and name
				with us. Connection relay servers may carry your encrypted video when a direct connection
				is not possible.
			</p>

			<h2>Your choices</h2>
			<p>
				You can ask us to delete your account and data at any time using the contact address
				published on our website.
			</p>

			<h2>Children</h2>
			<p>newfaces is for adults only. If we learn that someone under 18 is using it, we will remove them.</p>
		</LegalPage>
	);
}
