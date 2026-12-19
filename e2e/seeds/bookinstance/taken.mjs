// taken-if: is a copy with this title and imprint listed at /catalog/bookinstances with this status (and, for a copy
// that is not Available, this due date)? The imprint is what tells two copies of one book apart.
import { NotThere, answer, appUrl, items, page, param, text } from '../lib/seed.mjs'
import { dueText, statusOf } from './copy.mjs'

await answer('taken-if', async () => {
  const base = appUrl()
  const title = param('title')
  const imprint = param('imprint')
  const status = statusOf(param('status', { optional: true }))
  const due = param('due_back', { optional: true })
  const html = await page(base, '/catalog/bookinstances')

  // One list item per copy: "<a>Title : Imprint -&nbsp;</a><span>Status</span>", then "(Due: Mon D, YYYY)" unless Available.
  const copies = []
  for (const item of items(html)) {
    const m = item.match(/^\s*<a href="(\/catalog\/bookinstance\/[0-9a-f]+)">([\s\S]*?)<\/a>\s*<span[^>]*>([\s\S]*?)<\/span>([\s\S]*)$/)
    if (m === null) continue
    if (text(m[2]).replace(/\u00a0/g, ' ').trim() !== `${title} : ${imprint} -`) continue
    const dueMatch = text(m[4]).match(/\(Due: ([^)]*)\)/)
    copies.push({ href: m[1], status: text(m[3]).trim(), due: dueMatch?.[1] })
  }
  const what = `a copy of "${title}" with imprint "${imprint}"`
  if (copies.length === 0) throw new NotThere(`no copy of "${title}" with imprint "${imprint}" is listed at /catalog/bookinstances`)

  if (status === 'Available') {
    const copy = copies.find((c) => c.status === 'Available' && c.due === undefined)
    if (copy === undefined) throw new NotThere(`${what} is listed, but none is Available: ${copies.map((c) => c.status).join(', ')}`)
    return `${what} is listed as Available, at ${copy.href}`
  }
  const want = dueText(due)
  if (want === undefined) throw new NotThere(`${what} is listed, but none can be due on "${due}", which is not a date`)
  const copy = copies.find((c) => c.status === status && c.due === want)
  if (copy === undefined) {
    const seen = copies.map((c) => `${c.status}${c.due === undefined ? '' : ` due ${c.due}`}`).join(', ')
    throw new NotThere(`${what} is listed, but none is ${status} due ${want}: ${seen}`)
  }
  return `${what} is listed as ${status}, due ${want}, at ${copy.href}`
})
