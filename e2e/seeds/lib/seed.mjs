// What every seed's script shares: reading the port and the params, asking the application over HTTP through the same
// pages and form endpoints a browser uses, and printing the one JSON line Lingtai reads.
//
// Lingtai sets each param as an environment variable of its own name and reads only the last line a command prints:
// `run:` answers {"made": true}, `taken-if:` answers {"taken": true|false}, and either answers {"is_error": true} when
// it could not do what it was asked. Only a check that looked and did not find the data throws NotThere; anything else
// (the application down, a page that answered 429 or 500) is is_error, because "not there" would make the data twice.

/** Thrown by a check that looked and did not find the data: the only failure that is {"taken": false}. */
export class NotThere extends Error {}

/** Runs `body` and prints its answer for `command` ("run" or "taken-if") as the last line of stdout. */
export const answer = async (command, body) => {
  let line
  try {
    const message = await body()
    line = command === 'run' ? { made: true, message } : { taken: true, message }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    line = command === 'taken-if' && e instanceof NotThere ? { taken: false, message } : { is_error: true, message }
  }
  process.stdout.write(`${JSON.stringify(line)}\n`)
}

/** The application's base URL, from the port the command line passes as the first argument ({port:web}). */
export const appUrl = () => {
  const port = process.argv[2] ?? ''
  if (!/^\d+$/.test(port)) throw new Error(`usage: node <script> <port>, as node make.mjs {port:web}; got ${JSON.stringify(port)}`)
  return `http://127.0.0.1:${port}`
}

/** A param's value. A required one that is empty is a refusal, not an answer. */
export const param = (name, { optional = false } = {}) => {
  const value = (process.env[name] ?? '').trim()
  if (!optional && value === '') throw new Error(`the param ${name} is empty; it is required`)
  return value
}

const TIMEOUT = 15_000

const reach = async (url, init) => {
  try {
    return await fetch(url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT) })
  } catch (e) {
    throw new Error(`could not reach ${url}: ${e?.cause?.code ?? e?.message ?? e}`)
  }
}

/** A page's HTML. Anything but 200 is an error: a check that could not look must not answer "not there". */
export const page = async (base, path) => {
  const res = await reach(`${base}${path}`)
  if (res.status !== 200) throw new Error(`GET ${path} answered ${res.status}`)
  return res.text()
}

/**
 * Posts a form the way the browser does and returns where the application redirected to. The application answers a
 * created record with a redirect to its page; a form it refused comes back as the form again, with its errors listed.
 */
export const submit = async (base, path, fields, made) => {
  const res = await reach(`${base}${path}`, { method: 'POST', body: new URLSearchParams(fields) })
  const location = res.headers.get('location') ?? ''
  if (res.status === 302 && made.test(location)) return location
  const html = await res.text()
  const errors = [...html.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => text(m[1]))
  const why = errors.length > 0 ? `: ${errors.join('; ')}` : ''
  throw new Error(`POST ${path} answered ${res.status}${location ? ` to ${location}` : ''}, not a new record${why}`)
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' }

/** An HTML fragment's text, tags dropped and entities decoded. */
export const text = (html) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
      if (name[0] === '#') {
        const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10)
        return String.fromCodePoint(code)
      }
      return ENTITIES[name.toLowerCase()] ?? whole
    })

/** Every link on a page as { href, text }. */
export const links = (html) => [...html.matchAll(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1], text: text(m[2]).trim() }))

/** Every list item on a page, as its HTML. */
export const items = (html) => html.split(/<li[^>]*>/).slice(1).map((s) => s.split('</li>')[0])

/** The id an author's link carries on /catalog/authors, or undefined. Authors are listed as "Family, First". */
export const authorId = async (base, first, family) => {
  const html = await page(base, '/catalog/authors')
  const link = links(html).find((l) => /^\/catalog\/author\/[0-9a-f]+$/.test(l.href) && l.text === `${family}, ${first}`)
  return link?.href.split('/').pop()
}

/** The id of a book on /catalog/books, listed as its title linked to the book and then "(Family, First)", or undefined. */
export const bookId = async (base, title, first, family) => {
  const html = await page(base, '/catalog/books')
  for (const item of items(html)) {
    const m = item.match(/^\s*<a href="\/catalog\/book\/([0-9a-f]+)">([\s\S]*?)<\/a>([\s\S]*)$/)
    if (m === null) continue
    if (text(m[2]).trim() === title && text(m[3]).trim() === `(${family}, ${first})`) return m[1]
  }
  return undefined
}
