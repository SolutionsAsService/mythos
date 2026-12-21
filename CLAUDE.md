# Mythos Atlas: project rules

## Commits and credit
- Never credit Claude in commits, PRs or code: no `Co-Authored-By`, no "Generated with" lines.
- Commit as `SolutionsAsService` and credit only SolutionsAsService.
- Push to `main`.

## Deploy (Shadw and Vercel)
- Always build deploy-ready; never deploy. Do not run deploys, link or create projects, or change hosting, CI or domain settings.
- The root holds the static format: `index.html`, `vercel.json`, the committed `site/`. `vercel.json` keeps `"framework": null`, empty install and build commands, `"outputDirectory": "site"`, `"cleanUrls": true`, `"fluid": true`.
- No `package.json`, `vite.config.*` or `next.config.*` at the root: Shadw would detect a framework and produce no deployment. Tooling stays in `web/` and `server/`.
- Shadw runs no `api/` functions for static sites, so the site must work with no backend.
- Default address is `https://mythos.shadw.app/`. Use it for canonical, sitemap, Open Graph and structured data.
- Use only relative links and assets. The site must work at a domain root and in a subfolder.

## Building
- `cd web && npm test && npm run build`, then commit `web/` and `site/` together.
- Node builds fail on exFAT and FAT32 drives; work on NTFS.
- Multi-page: every section and entry has its own prerendered HTML file. Keep `web/scripts/prerender.ts` in step with the router.
- Every page links `favicon.svg`.
- Never submit a live form or hit a live webhook while testing.

## Content
- Never invent a historical relationship or claim an influence without evidence.
- Every link has a type and an evidence level. `w` or `s` on an influence link needs a source.
- Speculative links stay marked speculative; new links enter the review queue unreviewed.
- Original summaries only. No copyrighted text or franchise artwork.
