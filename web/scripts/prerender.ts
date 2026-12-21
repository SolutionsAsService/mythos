// Writes one HTML file per route so every page has its own URL on a plain static host.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Dataset } from '../src/lib/model.ts'

const SITE = 'https://mythos.shadw.app'
const out = new URL('../../site/', import.meta.url)
const data = JSON.parse(readFileSync(new URL('data/atlas.json', out), 'utf8')) as Dataset
const template = readFileSync(new URL('index.html', out), 'utf8')
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)

function page(path: string, title: string, description: string, ld?: object) {
  const depth = path.split('/').length - 1
  const up = depth ? '../'.repeat(depth) : './'
  const url = `${SITE}/${path}`
  let html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a: string) => a + esc(description))
    .replace(/(<meta name="atlas-root" content=")[^"]*/, (_, a: string) => a + up)
    .replaceAll('="./', `="${up}`)
  const head = [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:type" content="website">`,
    ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ')
  html = html.replace('</head>', () => `  ${head}\n  </head>`)
  const file = new URL(`${path || 'index'}.html`, out)
  mkdirSync(new URL('.', file), { recursive: true })
  writeFileSync(file, html)
  return url
}

const tagline = 'Explore the interconnected mythology, literature, philosophy, and imagination that shaped the worlds we know.'
const urls = [
  page('', 'Mythos Atlas — every story has an origin', tagline, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mythos Atlas', url: `${SITE}/`, description: tagline }),
  ...['Atlas', 'Timeline', 'Cultures', 'Library', 'Archetypes', 'Creators', 'Discover', 'Compare', 'Collections', 'Search', 'Sources', 'About']
    .map(t => page(t.toLowerCase(), `${t} — Mythos Atlas`, `${t}: ${tagline}`)),
  ...data.entities.map(e => page(`entity/${e.slug}`, `${e.name} — Mythos Atlas`, e.description)),
]
page('admin', 'Editorial desk — Mythos Atlas', 'Local editorial drafting desk.')
// The 404 page is served at any depth, so it points at the site root absolutely.
writeFileSync(new URL('404.html', out), template.replaceAll('="./', '="/').replace('name="atlas-root" content="/"', 'name="atlas-root" content="/"'))
writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`prerendered ${urls.length + 2} pages`)
