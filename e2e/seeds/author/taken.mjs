// taken-if: is an author with this first and family name listed at /catalog/authors, as "Family, First"?
import { NotThere, answer, appUrl, authorId, param } from '../lib/seed.mjs'

await answer('taken-if', async () => {
  const base = appUrl()
  const first = param('first_name')
  const family = param('family_name')
  const id = await authorId(base, first, family)
  if (id === undefined) throw new NotThere(`no author "${family}, ${first}" is listed at /catalog/authors`)
  return `author "${family}, ${first}" is listed, at /catalog/author/${id}`
})
