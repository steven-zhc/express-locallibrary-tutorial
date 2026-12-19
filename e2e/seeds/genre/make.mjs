// run: makes the genre through the "Create Genre" form's endpoint.
import { answer, appUrl, param, submit } from '../lib/seed.mjs'

await answer('run', async () => {
  const base = appUrl()
  const name = param('name')
  if (name.length < 3) throw new Error(`the genre name "${name}" is shorter than 3 characters, which the application refuses`)
  const at = await submit(base, '/catalog/genre/create', { name }, /^\/catalog\/genre\/[0-9a-f]+$/)
  return `genre "${name}" made, at ${at}`
})
