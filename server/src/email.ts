import { EMAIL_FROM, IS_PRODUCTION, RESEND_API_KEY } from "./config.ts";

interface Email {
  to: string;
  subject: string;
  text: string;
}

// Sends through Resend's HTTP API. Without RESEND_API_KEY the email is printed to the
// server log instead, which is how reset links are picked up during development.
export async function sendEmail({ to, subject, text }: Email): Promise<void> {
  if (!RESEND_API_KEY) {
    if (IS_PRODUCTION) console.error("RESEND_API_KEY is not set; email not sent.");
    else console.log(`\n[email] To: ${to}\n[email] Subject: ${subject}\n${text}\n`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: EMAIL_FROM, to, subject, text }),
  });
  if (!response.ok) {
    throw new Error(`Email send failed with status ${response.status}: ${await response.text()}`);
  }
}
