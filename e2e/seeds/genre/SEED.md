---
name: genre
description: Makes a genre with the given name in the LocalLibrary catalog, so it is listed at /catalog/genres; use it when a case needs a particular genre to exist.
params:
  name: the genre's name, at least 3 characters, plain text (letters, digits, spaces), e.g. Science Fiction
needs: []
---

Create the genre through the application's own form endpoint, the same request the
"Create Genre" page sends. The application answers with a redirect to the new genre's
detail page (or to the existing genre's page, if one with that name already exists).
No CLI, SQL or copied files are needed: the HTTP form makes the state.

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' \
  --data-urlencode "name=$name" \
  "http://127.0.0.1:{port:web}/catalog/genre/create"
```

The genre list page links every genre by name; the check below finds it there.

taken-if: curl -fsS "http://127.0.0.1:{port:web}/catalog/genres" | grep -F ">$name</a>"
