// run: makes the author through the "Create Author" form's endpoint.
import { answer, appUrl, param, submit } from '../lib/seed.mjs'

await answer('run', async () => {
  const base = appUrl()
  const first = param('first_name')
  const family = param('family_name')
  const at = await submit(
    base,
    '/catalog/author/create',
    { first_name: first, family_name: family },
    /^\/catalog\/author\/[0-9a-f]+$/,
  )
  return `author "${family}, ${first}" made, at ${at}`
})
