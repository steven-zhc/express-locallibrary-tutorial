// taken-if: is a genre with this name listed at /catalog/genres?
import { NotThere, answer, appUrl, links, page, param } from '../lib/seed.mjs'

await answer('taken-if', async () => {
  const base = appUrl()
  const name = param('name')
  const link = links(await page(base, '/catalog/genres')).find((l) => /^\/catalog\/genre\/[0-9a-f]+$/.test(l.href) && l.text === name)
  if (link === undefined) throw new NotThere(`no genre named "${name}" is listed at /catalog/genres`)
  return `genre "${name}" is listed, at ${link.href}`
})
