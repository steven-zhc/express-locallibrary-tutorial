---
name: book
description: Makes a book with the given title by the given author in the LocalLibrary catalog, so it is listed at /catalog/books as "Title (Family, First)"; use it when a case needs a particular book to exist.
params:
  title: the book's title, plain text without HTML characters or quotes (letters, digits, spaces), e.g. Foundation
  first_name: the first name of the book's author, letters and digits only (no spaces or punctuation), e.g. Isaac
  family_name: the family name of the book's author, letters and digits only (no spaces or punctuation), e.g. Asimov
needs: [author]
---

Create the book through the application's own form endpoint, the same request the
"Create Book" page sends. The application answers with a redirect to the new book's detail
page. The API is enough, so no CLI, SQL or copied files are needed. The form requires an
author id, a summary and an ISBN; the summary and ISBN are fixed filler, since no case
asks for them. The application does not deduplicate books, so the seed must run only when
the pre-check finds no such book.

The author is the `author` seed's data. Find its id from the author list, which links each
author as "Family, First" to `/catalog/author/<id>`. The page is one long line, so the id is
cut out of the matching link alone (`grep -o`); a greedy match on the whole line would take the
last author's id. If the author is absent, exit 2 and
name the parent.

```sh
author_id=$(curl -fsS "http://127.0.0.1:{port:web}/catalog/authors" \
  | grep -o "href=\"/catalog/author/[0-9a-f]*\">$family_name, $first_name<" \
  | sed 's|href="/catalog/author/\([0-9a-f]*\)">.*|\1|' | head -n 1)
if [ -z "$author_id" ]; then
  echo "author $family_name, $first_name is missing: the author seed must run first" >&2
  exit 2
fi
curl -fsS -o /dev/null -w '%{http_code}\n' \
  --data-urlencode "title=$title" \
  --data-urlencode "author=$author_id" \
  --data-urlencode "summary=A book made for acceptance." \
  --data-urlencode "isbn=9780000000000" \
  "http://127.0.0.1:{port:web}/catalog/book/create"
```

The book list shows each book as its title linked to the book, then the author as "(Family, First)"; the check below finds it there.

taken-if: curl -fsS "http://127.0.0.1:{port:web}/catalog/books" | grep -F ">$title</a> ($family_name, $first_name)"
