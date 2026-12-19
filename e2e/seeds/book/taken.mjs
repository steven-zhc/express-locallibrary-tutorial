// taken-if: is a book with this title by this author listed at /catalog/books, as "Title (Family, First)"?
import { NotThere, answer, appUrl, bookId, param } from '../lib/seed.mjs'

await answer('taken-if', async () => {
  const base = appUrl()
  const title = param('title')
  const first = param('first_name')
  const family = param('family_name')
  const id = await bookId(base, title, first, family)
  if (id === undefined) throw new NotThere(`no book "${title}" by ${family}, ${first} is listed at /catalog/books`)
  return `book "${title}" by ${family}, ${first} is listed, at /catalog/book/${id}`
})
