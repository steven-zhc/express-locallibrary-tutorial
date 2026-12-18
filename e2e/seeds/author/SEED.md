---
name: author
description: Makes an author with the given first and family name in the LocalLibrary catalog, so it is listed at /catalog/authors; use it when a case needs a particular author to exist.
params:
  first_name: the author's first name, letters and digits only (no spaces or punctuation), e.g. Isaac
  family_name: the author's family name, letters and digits only (no spaces or punctuation), e.g. Asimov
needs: []
---

Create the author through the application's own form endpoint, the same request the
"Create Author" page sends. The application answers with a redirect to the new author's
detail page. The API is enough, so no CLI, SQL or copied files are needed. The
application does not deduplicate authors, so the seed must run only when the pre-check
finds no such author.

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' \
  --data-urlencode "first_name=$first_name" \
  --data-urlencode "family_name=$family_name" \
  "http://127.0.0.1:{port:web}/catalog/author/create"
```

The author list links every author as "Family, First"; the check below finds it there.

taken-if: curl -fsS "http://127.0.0.1:{port:web}/catalog/authors" | grep -F ">$family_name, $first_name</a>"
