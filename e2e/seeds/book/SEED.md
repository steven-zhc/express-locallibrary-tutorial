---
name: book
description: Makes a book with the given title by the given author in the LocalLibrary catalog, so it is listed at /catalog/books as "Title (Family, First)"; use it when a case needs a particular book to exist.
params:
  title: the book's title, plain text without HTML characters or quotes (letters, digits, spaces), e.g. Foundation
  first_name: the first name of the book's author, letters and digits only (no spaces or punctuation), e.g. Isaac
  family_name: the family name of the book's author, letters and digits only (no spaces or punctuation), e.g. Asimov
needs: [author]
run: NODE_USE_ENV_PROXY=1 node make.mjs {port:web}
taken-if: NODE_USE_ENV_PROXY=1 node taken.mjs {port:web}
---

`run:` creates the book through the application's own form endpoint, the same request the "Create Book" page sends
(`POST /catalog/book/create`). The form requires an author id, a summary and an ISBN; the summary and ISBN are fixed
filler, since no case asks for them. The application answers with a redirect to the new book's page, which is what
`run:` takes as made. The API is enough, so no CLI, SQL or copied files are needed.

The author is the `author` seed's data and is never made here. `run:` finds its id on `/catalog/authors`, which links
each author as "Family, First" to `/catalog/author/<id>`; when no such author is listed it answers `is_error` saying to
run the author seed first.

The application does not deduplicate books, so the pre-check matters: `taken-if:` reads the book list at
`/catalog/books`, which shows each book as its title linked to the book and then "(Family, First)", and answers taken
when one entry has exactly this title and author. A page it could not read is `is_error`, never "not there".

Both scripts take the port as their argument and read the params from the environment; what they share is in
`../lib/seed.mjs`.

`NODE_USE_ENV_PROXY=1` is on the command line because the seed shell reaches the application only through the
sandbox's HTTP proxy, which it names in `HTTP_PROXY`; Node's `fetch` ignores that variable unless this one is set, and
a direct connection is refused (`EPERM`). Outside the sandbox there is no proxy and it changes nothing.
