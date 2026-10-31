# newfaces

Random one-to-one video chat. Press Start, meet a stranger, and press Next to meet someone else.

- `web/`: Next.js, TypeScript and Tailwind CSS
- `server/`: Node.js, Express, Socket.IO and Prisma with PostgreSQL

Video and audio go directly between browsers with WebRTC. The server only matches people and passes connection messages and text chat between them.

## Requirements

- Node.js 24 or newer (the server runs TypeScript directly)
- npm

## Setup

Server:

```bash
cd server
npm install
cp .env.example .env
```

Set `JWT_SECRET` in `server/.env` to a long random value, for example the output of `openssl rand -hex 32`.

You need a PostgreSQL database. Either run `docker compose -f docker-compose.dev.yml up -d` (the default `DATABASE_URL` in `.env.example` matches it), or without Docker run `npx prisma dev` in `server/` and copy the `postgres://` URL it prints into `DATABASE_URL`. Then create the tables:

```bash
npm run db:migrate
```

Web:

```bash
cd web
npm install
cp .env.example .env.local
```

## Run

Start each app in its own terminal:

```bash
cd server && npm run dev
cd web && npm run dev
```

Open <http://localhost:5174>. The server runs on port 4000.

To try a call on one computer, use two different browsers, or a normal and a private window. Browsers only allow camera access on `localhost` or HTTPS.

## Accounts

Guests can chat without signing in. Accounts can sign up with an email and a password of at least 8 characters. Passwords are hashed with scrypt and sign-in is rate limited. Email addresses are not verified yet.

Google sign-in is optional. To turn it on, set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` in `server/.env`.

## Pages

| Page | What it is |
| --- | --- |
| `/` | Landing page with the start card, how it works, and plans |
| `/login` | Log in or sign up (one form: an unknown email creates the account) |
| `/premium` | Plans |
| `/chat` | The video chat |

Friends, the gender filter and HD video are Premium features. There is no payment system, so Premium cannot be bought yet.

## Configuration

Some networks block direct connections between browsers. Set `TURN_URL` and `TURN_SECRET` (the shared secret of your coturn server) to add a relay for those users. `TURN_USERNAME` and `TURN_CREDENTIAL` still work for a single static login.

## Deploying

See [DEPLOY.md](DEPLOY.md) for the one-server Docker Compose setup (web, API, Postgres, TURN, HTTPS), moderation tools and backups.

## Scripts

| Folder | Command | What it does |
| --- | --- | --- |
| `server` | `npm run dev` | Start the server and restart on changes |
| `server` | `npm test` | Run the tests |
| `server` | `npm run typecheck` | Check types |
| `web` | `npm run dev` | Start the web app |
| `web` | `npm run build` | Create a production build |
| `web` | `npm run typecheck` | Check types |

## Project layout

```
web/src/
  app/         One folder per page
  components/  Chat, overlay, layout and UI components
  context/     Session, toast and call state
  hooks/       WebRTC connection and friends data
  lib/         API and socket clients
  constants/   Text and settings
server/src/
  matching/    Waiting queue and rooms
  realtime/    Socket.IO events
  routes/      Sign-in and friends endpoints
```
