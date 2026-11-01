# Deploying newfaces

One small server runs everything with Docker Compose: web, API, a TURN relay (coturn) and Caddy (automatic HTTPS). The database is **Neon** (hosted Postgres), so losing the server never loses user data. A 2 vCPU / 2 GB server is plenty for ~1000 users.

Free option: Oracle Cloud "Always Free" ARM server (see the end of this file). Any VPS works.

## 1. Before you start

- A domain you control.
- A Neon project (Postgres). Copy the **pooled** connection string and keep `?sslmode=require` on the end.
- (Optional but recommended) a [Resend](https://resend.com) account for password-reset email, and a Google OAuth client for Google sign-in.

## 2. DNS

Point these A records at the server's public IP. Leave them **DNS only** (no Cloudflare proxy) so WebSockets and TURN work:

- `example.com` and `www.example.com`
- `api.example.com`
- `turn.example.com`

The web app and API must share a parent domain (`example.com` / `api.example.com`) so the sign-in cookie is sent to the API.

## 3. Server and firewall

- SSH keys only; disable password login. Turn on automatic security updates.
- Install Docker and the Compose plugin.
- Open `22/tcp`, `80/tcp`, `443/tcp`, `3478/tcp`, `3478/udp` and `49160-49200/udp`. On cloud providers do this in **both** the provider's network rules and the machine's own firewall.

## 4. Configure

```bash
git clone <your repo> newfaces && cd newfaces
cp .env.example .env
```

Fill in `.env`: `APP_DOMAIN`, `PUBLIC_IP`, `PRIVATE_IP`, `DATABASE_URL`, `EMAIL_FROM`, and the optional keys. Generate `JWT_SECRET` and `TURN_SECRET` with `openssl rand -hex 32`. Never reuse development secrets, and never commit `.env`.

## 5. Password reset emails

Forgot-password sends an email with a link that works for 60 minutes.

1. Create a free account at <https://resend.com> and add your domain (it gives you DNS records to add).
2. Create an API key and put it in `.env` as `RESEND_API_KEY`.
3. Set `EMAIL_FROM` to an address on that domain, for example `newfaces <noreply@example.com>`.

Without `RESEND_API_KEY` no email is sent: in development the link is printed in the server log, and in production a "RESEND_API_KEY is not set" error is logged. Resend only delivers to your own address until the domain is verified.

## 6. Google sign-in (optional)

In Google Cloud Console, create an OAuth client (Web application):

- Authorized redirect URI: `https://api.example.com/auth/google/callback`
- On the OAuth consent screen, set the publishing status to **In production**, otherwise only listed test users can sign in.

Put the client ID and secret in `.env`.

## 7. Start

```bash
docker compose up -d --build
```

The API applies database migrations on every start. Check `https://api.example.com/health`, then `docker compose ps` (everything should be `healthy`).

Test TURN once with <https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/>: add `turn:turn.example.com:3478` with a username and credential generated from `TURN_SECRET`, and look for a `relay` candidate.

## 8. Check before announcing

- Sign up, log in, and run forgot-password with a real email.
- Google sign-in.
- A video call between a phone on mobile data and a laptop on Wi-Fi.
- `cd server && npm run make-admin -- you@example.com`, then open `/admin`.
- Load test from your own computer: `cd server && npm run load-test -- --url https://api.example.com --clients 500 --seconds 60`. It simulates guests searching, chatting and skipping, and prints how long matching takes. Run it before launch, never at a server you don't own.

## Operations

- **Uptime:** point an uptime monitor (UptimeRobot, BetterStack) at `https://api.example.com/health`. It returns 503 when the database is unreachable.
- **Logs:** `docker compose logs -f server`. Each container keeps at most 30 MB of logs.
- **Update:** `git pull && docker compose up -d --build`. Expect a few seconds of downtime and every call reconnecting, so deploy at quiet hours.
- **Rollback:** `git checkout <previous commit>` then the same command.
- **Backups:** Neon keeps point-in-time history (check it is enabled on your plan). `./scripts/backup.sh` writes an extra dump you hold yourself.
- **Checks on every push:** `.github/workflows/ci.yml` runs the server type check and tests and the web build.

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

## Oracle Cloud free ARM server

The Always Free tier allows an Ampere A1 machine (up to 4 CPUs and 24 GB RAM) with about 10 TB of outbound traffic a month, which is far more than ~1000 users need. Check Oracle's current limits.

- Create the instance with the Ubuntu ARM image. Docker and every image used here support ARM.
- "Out of host capacity" is common in popular regions: retry later or try another availability domain. The region cannot be changed afterwards (for India, pick Mumbai or Hyderabad).
- Upgrade the account to Pay As You Go. It still costs nothing within the free limits and reduces the chance of an idle instance being reclaimed.
- Reserve a fixed public IP and use it as `PUBLIC_IP`. `PRIVATE_IP` is the address from `ip addr` (usually `10.x.x.x`).
- Open the ports in the VCN security list **and** on the machine. Ubuntu images block most ports with iptables by default:

  ```bash
  sudo iptables -I INPUT -p tcp -m multiport --dports 80,443,3478 -j ACCEPT
  sudo iptables -I INPUT -p udp -m multiport --dports 3478,49160:49200 -j ACCEPT
  sudo apt-get install -y iptables-persistent && sudo netfilter-persistent save
  ```
- It is a single machine. Keep a $5-6 VPS in mind as a fallback; the same compose file works there.

## Scaling note

Matching state lives in the memory of one API process, so run exactly one `server` instance. That comfortably handles several hundred concurrent users. Going beyond one instance needs a shared queue (Redis) first.
