// What a copy's params ask for, read the same way by run: and taken-if:.

export const STATUSES = ['Available', 'Loaned', 'Maintenance', 'Reserved']

// The copy list shows a due date as "Mon D, YYYY" in en-US and UTC, the application's own format.
const dueFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })

/** "2026-12-25" as the copy list writes it, or undefined for a value that is not a date of that form. */
export const dueText = (due) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return undefined
  const date = new Date(`${due}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== due) return undefined
  return dueFormat.format(date)
}

/** An empty status means Loaned. */
export const statusOf = (status) => (status === '' ? 'Loaned' : status)
