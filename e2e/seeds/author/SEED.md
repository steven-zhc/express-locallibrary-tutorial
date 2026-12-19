---
name: author
description: Makes an author with the given first and family name in the LocalLibrary catalog, so it is listed at /catalog/authors; use it when a case needs a particular author to exist.
params:
  first_name: the author's first name, letters and digits only (no spaces or punctuation), e.g. Isaac
  family_name: the author's family name, letters and digits only (no spaces or punctuation), e.g. Asimov
needs: []
run: NODE_USE_ENV_PROXY=1 node make.mjs {port:web}
taken-if: NODE_USE_ENV_PROXY=1 node taken.mjs {port:web}
---

`run:` creates the author through the application's own form endpoint, the same request the "Create Author" page sends
(`POST /catalog/author/create`, no dates). The application answers with a redirect to the new author's page, which is
what `run:` takes as made; a form it refuses (a name with a space or punctuation) comes back with its errors, and `run:`
answers `is_error` quoting them. The API is enough, so no CLI, SQL or copied files are needed.

The application does not deduplicate authors, so the pre-check matters: `taken-if:` reads the author list at
`/catalog/authors`, which links every author as "Family, First", and answers taken when one link is exactly that name.
A page it could not read is `is_error`, never "not there".

Both scripts take the port as their argument and read the params from the environment; what they share is in
`../lib/seed.mjs`.

`NODE_USE_ENV_PROXY=1` is on the command line because the seed shell reaches the application only through the
sandbox's HTTP proxy, which it names in `HTTP_PROXY`; Node's `fetch` ignores that variable unless this one is set, and
a direct connection is refused (`EPERM`). Outside the sandbox there is no proxy and it changes nothing.
