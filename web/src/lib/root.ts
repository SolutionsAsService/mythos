const meta = document.querySelector<HTMLMetaElement>('meta[name="atlas-root"]')?.content ?? './'
/** Absolute URL of the site folder, wherever the site happens to be hosted. */
export const rootUrl = new URL(import.meta.env.DEV ? '/' : meta, location.href)
