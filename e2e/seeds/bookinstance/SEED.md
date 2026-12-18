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
---

Create the copy through the application's own form endpoint, the same request the
"Create BookInstance" page sends (`status`, and `due_back` as an ISO date when given). The API is
enough, so no CLI, SQL or copied files are needed. The application does not deduplicate
copies, so the seed must run only when the pre-check finds no such copy. A copy with status
`Available` is available to borrow; the list shows no due date for it.

The book is the `book` seed's data. Find its id from the book list, which links each book as
`/catalog/book/<id>` followed by "(Family, First)". The page is one long line, so the id is
cut out of the matching link alone (`grep -o`). If the book is absent, exit 2 and name the parent.

```sh
status="${status:-Loaned}"
book_id=$(curl -fsS "http://127.0.0.1:{port:web}/catalog/books" \
  | grep -o "href=\"/catalog/book/[0-9a-f]*\">$title</a> ($family_name, $first_name)" \
  | sed 's|href="/catalog/book/\([0-9a-f]*\)">.*|\1|' | head -n 1)
if [ -z "$book_id" ]; then
  echo "book $title by $family_name, $first_name is missing: the book seed must run first" >&2
  exit 2
fi
if [ "$status" != "Available" ] && [ -z "$due_back" ]; then
  echo "due_back is required when status is $status" >&2
  exit 1
fi
curl -fsS -o /dev/null -w '%{http_code}\n' \
  --data-urlencode "book=$book_id" \
  --data-urlencode "imprint=$imprint" \
  --data-urlencode "status=$status" \
  --data-urlencode "due_back=$due_back" \
  "http://127.0.0.1:{port:web}/catalog/bookinstance/create"
```

The copy list shows each copy as one list item: the title and imprint, its status, and for a
copy that is not Available "(Due: Mon D, YYYY)" (en-US, UTC). The check splits the page at each
list item and finds the item with this title and imprint. For an Available copy it requires
Available and no "(Due:"; otherwise it requires the status and the formatted date.

taken-if: s="${status:-Loaned}"; item=$(curl -fsS "http://127.0.0.1:{port:web}/catalog/bookinstances" | awk '{gsub(/<li>/,"\n")}1' | grep -F ">$title : $imprint -" | grep -F ">$s<" | head -n 1); [ -n "$item" ] && if [ "$s" = Available ]; then ! printf '%s' "$item" | grep -qF "(Due:"; else printf '%s' "$item" | grep -qF "(Due: $(node -e 'console.log(new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(process.env.due_back)))'))"; fi
