# Mythos Atlas

An interactive map of how mythology, literature, philosophy and fictional universes connect.
Built from [design/master-prompt.md](design/master-prompt.md). Live address once deployed: <https://mythos.shadw.app/>

## Layout

| Path | What it is |
| --- | --- |
| `site/` | The built static site. **Committed**: this is what gets deployed. |
| `web/` | Vue 3, TypeScript, Vite, Pinia, D3 and Tailwind source, plus the seed data in `web/data/`. |
| `server/` | Optional API: Express, Prisma, PostgreSQL. |
| `index.html`, `vercel.json` | Static deploy format for Shadw and Vercel. |

## Develop the site

Needs Node 22.18 or later, on a drive formatted NTFS or a Unix filesystem.

```sh
cd web
npm ci
npm run dev
npm test
npm run build   # rewrites ../site, then commit it
```

## Data

Edit the pipe-separated files in `web/data/`. The build fails on unknown slugs, types or sources.
The dataset was compiled with AI assistance and **has not been reviewed by a human editor**; all links
are marked unreviewed and citations are whole-work, without page numbers. Check before relying on it.

## Deploy

The repository root is deploy-ready for static hosting: no install, no build, output `site/`.
Import the repository into Shadw (project name `mythos`) or Vercel. If the project gets another
address, change `SITE` in `web/scripts/prerender.ts` and the canonical link in `index.html`, then rebuild.

The static site needs no server. Collections and editorial drafts live in the visitor's browser.

## Optional API and database

```sh
cp .env.example .env      # set POSTGRES_PASSWORD and ADMIN_TOKEN
docker compose up --build
docker compose exec app node src/seed.ts
```

Without Docker: `cd server && npm ci && npm run generate && npm run migrate && npm run seed && npm start`
with `DATABASE_URL` set. `npm test` in `server/` runs migrations, seed and API checks on a temporary
PostgreSQL. See [docs/API.md](docs/API.md). The Docker files have not been run yet.

## Not built yet

- AI research assistant (the prompt marks it as future work; the review queue is ready for it).
- User accounts. Collections are per browser; the database tables exist but no route exposes them.
- Semantic search and GraphQL.
- Page-level evidence: the quotation and page fields are empty.
- Image storage: the editorial desk keeps small images inside the dataset.
