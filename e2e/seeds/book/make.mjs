// run: makes the book through the "Create Book" form's endpoint, by the author the author seed made.
import { answer, appUrl, authorId, param, submit } from '../lib/seed.mjs'

await answer('run', async () => {
  const base = appUrl()
  const title = param('title')
  const first = param('first_name')
  const family = param('family_name')
  const author = await authorId(base, first, family)
  if (author === undefined) {
    throw new Error(`author "${family}, ${first}" is not listed at /catalog/authors; run the author seed first`)
  }
  const at = await submit(
    base,
    '/catalog/book/create',
    { title, author, summary: 'A book made for acceptance.', isbn: '9780000000000' },
    /^\/catalog\/book\/[0-9a-f]+$/,
  )
  return `book "${title}" by ${family}, ${first} made, at ${at}`
})
