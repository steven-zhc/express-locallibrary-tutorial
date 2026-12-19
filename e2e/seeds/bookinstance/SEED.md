---
name: bookinstance
description: Makes a copy of a book in the LocalLibrary catalog with a given status (Available to borrow, or Loaned with a due-back date, and so on), listed at /catalog/bookinstances with its title, imprint and status; use it when a case needs a copy that is available to borrow or one on loan.
params:
  title: the title of the book the copy belongs to, plain text (letters, digits, spaces), e.g. Foundation
  first_name: the first name of that book's author, letters and digits only, e.g. Isaac
  family_name: the family name of that book's author, letters and digits only, e.g. Asimov
  imprint: the copy's imprint, which tells copies apart; plain text (letters, digits, spaces), e.g. London Gollancz 1951
  status?: the copy's status, one of Available, Loaned, Maintenance, Reserved; left empty means Loaned
  due_back?: the date the copy is due back, as YYYY-MM-DD, e.g. 2026-12-25; give it for a copy that is not Available, leave it empty for an Available copy
needs: [book]
repeats: imprint
run: NODE_USE_ENV_PROXY=1 node make.mjs {port:web}
taken-if: NODE_USE_ENV_PROXY=1 node taken.mjs {port:web}
---

A book has many copies that look alike, so a copy is told apart by its imprint (`repeats: imprint`): each imprint is one
copy, and a case that needs two copies of one book asks for two imprints.

`run:` creates the copy through the application's own form endpoint, the same request the "Create BookInstance" page
sends (`POST /catalog/bookinstance/create`, with `status`, and `due_back` as an ISO date when given). The application
answers with a redirect to the new copy's page, which is what `run:` takes as made. A status that is not one of the
four, or a copy that is not Available with no `due_back`, is refused before anything is sent. The API is enough, so no
CLI, SQL or copied files are needed. A copy with status `Available` is available to borrow; the list shows no due date
for it.

The book is the `book` seed's data and is never made here. `run:` finds its id on `/catalog/books`, which shows each book
as its title linked to `/catalog/book/<id>` and then "(Family, First)"; when no such book is listed it answers
`is_error` saying to run the book seed first.

The application does not deduplicate copies, so the pre-check matters: `taken-if:` reads the copy list at
`/catalog/bookinstances`, one list item per copy — the title and imprint, its status, and for a copy that is not
Available "(Due: Mon D, YYYY)" in en-US and UTC — and answers taken when one item has this title and imprint and the
asked status: for an Available copy, no due date; otherwise the formatted `due_back`. The list does not show a copy's
author, so the check reads the title and the imprint, not the author. A page it could not read is `is_error`, never "not
there".

Both scripts take the port as their argument and read the params from the environment; what they share is in
`../lib/seed.mjs` and `copy.mjs`.

`NODE_USE_ENV_PROXY=1` is on the command line because the seed shell reaches the application only through the
sandbox's HTTP proxy, which it names in `HTTP_PROXY`; Node's `fetch` ignores that variable unless this one is set, and
a direct connection is refused (`EPERM`). Outside the sandbox there is no proxy and it changes nothing.
