// run: makes a copy through the "Create BookInstance" form's endpoint, of the book the book seed made.
import { answer, appUrl, bookId, param, submit } from '../lib/seed.mjs'
import { STATUSES, dueText, statusOf } from './copy.mjs'

await answer('run', async () => {
  const base = appUrl()
  const title = param('title')
  const first = param('first_name')
  const family = param('family_name')
  const imprint = param('imprint')
  const status = statusOf(param('status', { optional: true }))
  const due = param('due_back', { optional: true })
  if (!STATUSES.includes(status)) throw new Error(`status "${status}" is not one of ${STATUSES.join(', ')}`)
  if (status !== 'Available' && due === '') throw new Error(`due_back is required when the status is ${status}`)
  if (due !== '' && dueText(due) === undefined) throw new Error(`due_back "${due}" is not a date written YYYY-MM-DD`)

  const book = await bookId(base, title, first, family)
  if (book === undefined) {
    throw new Error(`book "${title}" by ${family}, ${first} is not listed at /catalog/books; run the book seed first`)
  }
  const at = await submit(
    base,
    '/catalog/bookinstance/create',
    { book, imprint, status, due_back: due },
    /^\/catalog\/bookinstance\/[0-9a-f]+$/,
  )
  return `a copy of "${title}" with imprint "${imprint}" made as ${status}${status === 'Available' ? '' : `, due ${due}`}, at ${at}`
})
