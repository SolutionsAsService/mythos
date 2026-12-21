# Mythos Atlas API

Base URL `http://localhost:8787`. JSON in and out. Invalid input returns 400 with details.

## Public (read only)

| Method and path | Notes |
| --- | --- |
| `GET /api/health` | Checks the database. |
| `GET /api/entities?q=&category=&page=&size=` | Full-text search and pagination, `size` up to 100. |
| `GET /api/entities/:slug` | Entry with creator, links, evidence and sources. |
| `GET /api/path?from=&to=&speculative=false` | Shortest recorded route. 404 if none. |
| `GET /api/sources?page=&size=` | Sources. |
| `GET /api/export` | Whole dataset without rejected links, in the import format. |

Unreviewed links are public and carry `status: "unreviewed"`.

## Admin

Send `Authorization: Bearer $ADMIN_TOKEN`. With no token of 24+ characters set, these return 503.

| Method and path | Body |
| --- | --- |
| `POST /api/admin/import` | `{ entities, relations, sources }` as exported. |
| `PUT /api/admin/entities/:slug` | `{ name, description, category, start, end, region, tags }` |
| `DELETE /api/admin/entities/:slug` | Also removes its links. |
| `PUT /api/admin/sources/:id` | `{ title, author, year, type, publisher, url, notes }` |
| `GET /api/admin/review` | Unreviewed links, paginated. |
| `PUT /api/admin/relationships` | `{ source, target, type, evidence, description, sources }` |
| `POST /api/admin/relationships/:key/review` | `{ "status": "approved" }` or `"rejected"` |
| `DELETE /api/admin/relationships/:key` | |

New and edited links are always `unreviewed`. Only the review route approves one, so a future
AI assistant that proposes links through these routes cannot publish them as verified.

Type codes: `di` direct influence, `hd` historical descendance, `ca` cultural adaptation, `ss` shared
source, `tp` thematic parallel, `as` archetypal similarity, `ph` philosophical, `va` aesthetic,
`sc` speculative, `po` belongs to, `cr` created. Evidence: `w`, `s`, `p`, `i`, `x`.

There is no rate limiting. Put the API behind a proxy that has it before exposing it.
