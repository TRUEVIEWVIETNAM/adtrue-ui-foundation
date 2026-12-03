## Intent

Searching finds a record from text the person remembers: part of a name, a code from an invoice, a client. Unlike [Filter](/scenarios/filter/), people do not pick from known values, so the screen has to say what the search looks at, show what it understood, and help when it finds nothing.

There are two kinds. A **list search** narrows the list on the current page (screens, campaigns) and sits first in the filter row. A **global search** jumps to any record from anywhere; it lives in the top bar or a [Command palette](/components/command-palette/). This page covers the list search; the global one follows the same rules.

## Flow

1. The person types in the search field. The placeholder says what can be matched ("Tên hoặc mã chiến dịch…").
2. They press Enter (without JavaScript the form submits as `?q=`); with JavaScript the results may update after a short pause in typing.
3. The page echoes the query and the count: "3 chiến dịch khớp “tết”". The query stays in the field and in the URL.
4. Each result shows enough to tell similar records apart (code, dates, client, status).
5. If nothing matches, an [Empty state](/components/empty-state/) repeats the query and suggests the next step: check the code, search by name, include archived records, clear the search.
6. Clearing the field ("Xoá tìm kiếm" or Esc) brings the full list back.

## Rules

- **Say in the placeholder and the name what can be searched.** People type a code into a name-only search and conclude the record does not exist.
- **Match without accents and case.** Vietnamese users often type "tet" for "Tết", and a strict match turns a typing habit into "not found".
- **Match codes exactly and names partially.** A code is copied from a document and should land on one record; a name is half-remembered.
- **Echo the query with the results.** The echo reveals typos and tells people the search ran.
- **Never end on an empty page.** Every no-result state offers at least one way forward, because a dead end feels like missing data.
- **Keep the query in the URL.** Results can then be shared, and the back button returns to them.

## Do and don't

<!-- example: named-search -->

<!-- example: no-result-echo -->

<!-- example: unnamed-search -->

<!-- example: bare-no-result -->

## Accessibility

- `at-search` is a `form` with `role="search"` and an `aria-label`; the input has its own `aria-label` that says what it matches. The placeholder is a hint, not the name.
- The result line has `role="status"`, so the count is announced when results update in place.
- Do not move focus to the results while the person is still typing; let them press Tab or the arrow keys.
- The clear button is shown only with JavaScript (`data-at-js-only hidden`); without it, the browser's own clear on `type="search"` and an empty submit do the job.

## Extending

- **Search plus filters:** search first in the filter row, then the labelled filters; both submit in the same form, so the URL keeps both, as in [Data tables & lists](/ui-patterns/data-tables/).
- **Results as a table or a list:** keep the list's normal layout ([Data table](/components/table/) for screens, [List](/components/list/) for campaigns). Do not build a separate "search results" layout.
- **Highlighting matches:** the foundation has no highlight class. Echo the query instead; do not add custom `mark` styling.
- **Suggestions while typing:** use [Combobox (Autocomplete)](/components/combobox/) when picking one record is the goal (choose a campaign to attach), not for narrowing a list.
- **Recent searches** belong in the [Command palette](/components/command-palette/), shown before anything is typed; never store them without saying so. [Suggestions](/components/suggestions/) is for assistant prompts, not search history.

## AdTRUE example

Finding a campaign by name or code. Typing "tết" (accents optional) matches three campaigns; each shows its code, dates, client and status, so the right one is easy to spot. A code such as `CD-2027-0115` would match exactly one.

<!-- example: campaign-search -->
