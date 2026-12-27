# CineSocial

A social movie platform: discover films and TV shows, review them, follow friends, and chat or call, all in one app. Built as a Full Stack Web Development course project.

**Live demo:** https://wad-esteemed-campus.ngrok-free.dev
(Click **Visit Site** on the ngrok warning page. The demo is online only while the host machine is running.)

## Features

- Sign up with email or Google, with a taste quiz for new users
- Movie and TV search and discovery, details and trailers (TMDB)
- Watchlist and personalised recommendations
- Reviews, likes and threaded comments
- Profiles, follows, activity feed and privacy settings
- Communities with discussion posts
- One-to-one and group chat (Socket.IO)
- Voice and video calls (LiveKit)
- Nearby cinema finder (OpenStreetMap)
- Notification settings

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, Tailwind CSS 4, TanStack Query, Framer Motion |
| Backend | NestJS 12, Passport (JWT and Google), Swagger |
| Database | PostgreSQL (Supabase) with Prisma 6 |
| Real time | Socket.IO, LiveKit |
| Deployment | Docker Compose, Caddy, ngrok |

## Architecture

```
Browser -> ngrok -> Caddy (:80) -> /api, /socket.io, /uploads -> server (:3000)
                                -> everything else            -> client (:3001)
```

## Project structure

```
client/             Next.js frontend
server/             NestJS API
server/prisma/      Database schema and migrations
docker-compose.yml  All services
Caddyfile           Reverse proxy routes
```

## Run with Docker

You need Docker Desktop, a PostgreSQL database and a TMDB API key.

1. Clone the repository.

   ```bash
   git clone https://github.com/areebax07/cineSocial.git
   cd cineSocial
   ```

2. Create `server/.env`:

   ```properties
   DATABASE_URL=
   JWT_SECRET=
   TMDB_API_KEY=
   OMDB_API_KEY=
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   LIVEKIT_URL=
   LIVEKIT_API_KEY=
   LIVEKIT_API_SECRET=
   ```

3. Create `.env` in the project root:

   ```properties
   PUBLIC_URL=http://localhost:8080
   NGROK_AUTHTOKEN=
   ```

4. Start the app.

   ```bash
   docker compose up -d --build server client proxy
   ```

5. For a new, empty database only, create the tables.

   ```bash
   cd server
   npm install
   npx prisma migrate deploy
   ```

Open http://localhost:8080. API documentation is at http://localhost:8080/api/docs.

## Public URL

1. Set `PUBLIC_URL` to your ngrok dev domain and add your `NGROK_AUTHTOKEN`.
2. Run `docker compose up -d --build`.
3. In Google Cloud Console, add:
   - JavaScript origin: `<PUBLIC_URL>`
   - Redirect URI: `<PUBLIC_URL>/api/auth/google/callback`

Rebuild after changing `PUBLIC_URL`, because the frontend stores it at build time.

## Run without Docker

```bash
# Terminal 1: API on port 3000
cd server
npm install
npx prisma generate
npm run start:dev

# Terminal 2: web app on port 3001
cd client
npm install
npm run dev
```

The `.env` files must never be committed.
