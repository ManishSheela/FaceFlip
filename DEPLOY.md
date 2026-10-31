# Deploying newfaces

One small VPS (2 vCPU / 2 GB RAM is plenty for ~500 users) runs everything with Docker Compose: web, API, Postgres, a TURN relay and Caddy (automatic HTTPS).

## 1. DNS

Point these A records at the server's public IP. Leave them **DNS only** (no Cloudflare proxy) so WebSockets and TURN work:

- `example.com` and `www.example.com`
- `api.example.com`
- `turn.example.com`

The web app and API must share a parent domain (`example.com` / `api.example.com`) so the sign-in cookie is sent to the API.

## 2. Firewall

Open: `80/tcp`, `443/tcp`, `3478/tcp`, `3478/udp`, `49160-49200/udp`.

## 3. Configure

```bash
cp .env.example .env
```

Fill in `APP_DOMAIN`, `PUBLIC_IP` and these secrets (each `openssl rand -hex 32`): `POSTGRES_PASSWORD`, `JWT_SECRET`, `TURN_SECRET`.

## 4. Password reset emails

Forgot-password sends an email with a link that works for 60 minutes.

1. Create a free account at <https://resend.com> and add your domain (it gives you DNS records to add).
2. Create an API key and put it in `.env` as `RESEND_API_KEY`.
3. Set `EMAIL_FROM` to an address on that domain, for example `newfaces <noreply@example.com>`.

Without `RESEND_API_KEY` no email is sent: in development the link is printed in the server log, and in production a "RESEND_API_KEY is not set" error is logged. Resend only delivers to your own address until the domain is verified.

## 5. Google sign-in (optional)

In Google Cloud Console, create an OAuth client (Web application):

- Authorized redirect URI: `https://api.example.com/auth/google/callback`
- On the OAuth consent screen, set the publishing status to **In production**, otherwise only listed test users can sign in.

Put the client ID and secret in `.env`.

## 6. Start

```bash
docker compose up -d --build
```

The API applies database migrations on every start. Check `https://api.example.com/health`.

Test TURN once with <https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/>: add `turn:turn.example.com:3478`, a username/credential generated from `TURN_SECRET` (or temporarily test with a static user), and look for a `relay` candidate.

## Operations

- **Backups:** `./scripts/backup.sh` writes a compressed dump to `backups/`. Run it daily from cron and copy the folder off the server.
- **Monitoring:** point an uptime monitor (UptimeRobot, BetterStack) at `https://api.example.com/health`. It returns 503 when the database is unreachable.
- **Logs:** `docker compose logs -f server`.
- **Update:** `git pull && docker compose up -d --build`.

## Moderation

Three distinct reporters within 24 hours auto-ban the reported account (or, for guests, their hashed IP) for 24 hours. Open reports can be reviewed in the admin dashboard.

### Admin dashboard

1. Sign up on the site with the email you will use as admin.
2. Make that account an admin (run on the server, or locally against the same database):

   ```bash
   cd server && npm run make-admin -- you@example.com
   ```

   Use `-- you@example.com --remove` to take admin access away.
3. Open `/admin`. You get live counts, a queue of reported people (most reporters first, "Under 18" reports highlighted), and buttons to ban for 24 hours, 7 days, 30 days or permanently, or to dismiss the reports. The Bans tab lists active bans with an Unban button.

Dismissed and actioned reports no longer count toward the auto-ban threshold.

Ban keys (shown on each card) look like `user:<id>` or `ip:<hash>`.

## Referrals

A signed-in user gets an invite link (`https://example.com/?ref=<code>`). When a friend signs up through it (email or Google), both get 48 hours of Premium, stacked on any Premium they already have. Each person can be rewarded for at most 10 friends. Change `REFERRAL_REWARD_HOURS` and `MAX_REWARDED_REFERRALS` in `server/src/config.ts`.

Emails are not verified yet, so someone can create fake accounts to farm hours. The 10-friend cap limits the damage; add email verification before raising it.

## Scaling note

Matching state lives in the memory of one API process, so run exactly one `server` instance. That comfortably handles several hundred concurrent users. Going beyond one instance needs a shared queue (Redis) first.
