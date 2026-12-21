import { createApp } from './app.ts'
import { db } from './db.ts'

const port = Number(process.env.PORT) || 8787
createApp(db, { adminToken: process.env.ADMIN_TOKEN, corsOrigin: process.env.CORS_ORIGIN })
  .listen(port, () => console.log(`Mythos Atlas API on :${port}`))
