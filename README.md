# aliaziz.design

The personal site of [Ali Aziz](https://aliaziz.design), AI-Native Product Designer & Design Engineer. Designed and built by Ali with Claude Code.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS · SQLite (better-sqlite3) · Claude API · self-hosted on a VPS with Nginx and PM2.

## What's in it
- **Portfolio and case studies:** all copy lives in `src/content/` (`profile.ts`, `case-studies.ts`, `posts.json`).
- **"Ask my AI" assistant:** `/api/chat/` streams answers from Claude using a cached knowledge block built from the same content files, with a per-IP rate limit, a daily spend cap and an eval set (`npm run evals`).
- **Booking:** a call booker with Google Calendar sync, emails and self-serve rescheduling.
- **Admin / CMS** at `/admin`: every section editable with history and restore, media library, enquiries, SEO and AI-search checks, tracking settings. Edits are stored in SQLite and override the code defaults.

## Develop
```bash
cp .env.example .env.local   # add ANTHROPIC_API_KEY to test the assistant
npm install
npm run dev
```

## Deploy
`npm run deploy` uploads the source to the VPS and runs `deploy/deploy.sh` there (build, new release folder, symlink swap, `pm2 reload`). Secrets live only in the server's `.env`.

## License
© Ali Aziz. All rights reserved. The code is public to read and learn from; it is not licensed for reuse or redistribution.
