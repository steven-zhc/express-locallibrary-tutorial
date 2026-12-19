---
name: genre
description: Makes a genre with the given name in the LocalLibrary catalog, so it is listed at /catalog/genres; use it when a case needs a particular genre to exist.
params:
  name: the genre's name, at least 3 characters, plain text (letters, digits, spaces), e.g. Science Fiction
needs: []
run: NODE_USE_ENV_PROXY=1 node make.mjs {port:web}
taken-if: NODE_USE_ENV_PROXY=1 node taken.mjs {port:web}
---

`run:` creates the genre through the application's own form endpoint, the same request the "Create Genre" page sends
(`POST /catalog/genre/create`). The application answers with a redirect to the new genre's page, which is what `run:`
takes as made; a form it refuses comes back with its errors, and `run:` answers `is_error` quoting them. The API is
enough, so no CLI, SQL or copied files are needed.

`taken-if:` reads the genre list at `/catalog/genres`, which links every genre by name, and answers taken when one link
is exactly this name. A page it could not read (the application down, a 429 or a 500) is `is_error`, never "not there".

Both scripts take the port as their argument and read `name` from the environment; what they share is in `../lib/seed.mjs`.

`NODE_USE_ENV_PROXY=1` is on the command line because the seed shell reaches the application only through the
sandbox's HTTP proxy, which it names in `HTTP_PROXY`; Node's `fetch` ignores that variable unless this one is set, and
a direct connection is refused (`EPERM`). Outside the sandbox there is no proxy and it changes nothing.
