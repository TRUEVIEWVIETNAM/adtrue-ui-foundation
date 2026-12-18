## Intent

AdTRUE screens are full of text that does not fit: campaign names with three malls in them, stream keys, notes from the building manager. This page decides, for each kind of text, whether it is cut, wrapped, clamped, expanded on demand or moved into a menu, so the same kind of text behaves the same way on every screen.

## Anatomy

| Text | Treatment | Component |
|---|---|---|
| Name of a campaign, screen or playlist in a table or list | Cut to one line with "…"; the full name in `title` | [Text](/components/text/) `at-text--truncate` with `data-at-text` |
| Number, ID, code, stream key | Never cut. Monospace; a copy button for long codes | [Text](/components/text/) `at-text--mono` + `at-text__copy` |
| Description, note | Clamped to 2 lines | [Text](/components/text/) `at-text--clamp` |
| Long content people may need in full (terms, a log) | Short preview, "Xem thêm" expands it | [Spoiler](/components/spoiler/) |
| Row actions beyond the first two | Moved into a "…" menu | [Dropdown menu](/components/dropdown-menu/) |
| Button label | Never cut: write a shorter label | [Button](/components/button/) |
| Heading, form label, error message | Wraps | — |

### Choosing

| If the text… | Then |
|---|---|
| is read to compare or copy (numbers, codes) | show it in full; let the column grow or wrap the line |
| identifies a row and the row opens a detail page | cut to one line; the detail page shows it in full |
| explains something and the first lines carry the gist | clamp to 2 lines |
| must be readable in full on this page | wrap, or a spoiler when it is longer than ~6 lines |
| is an action | keep the label short; move rare actions into the menu |

## Rules

- **Never cut numbers, IDs, codes or stream keys.** A cut "LED-HN-00…" can be LED-HN-001 or LED-HN-009; people compare and copy these.
- **Long codes use `at-text--mono` with a copy button.** Monospace keeps similar characters apart (0/O, 1/l), and copying beats retyping 32 characters.
- **Cut a name in a table to one line and keep the full name reachable.** `data-at-text` sets `title` while the text is cut; the detail page always shows it in full. Set the column width with `--at-text-max`.
- **Clamp descriptions to 2 lines.** The first two lines carry the gist; the detail page or a spoiler shows the rest.
- **Never cut a button label.** Write a shorter label ("Xuất" instead of "Xuất báo cáo dạng PDF") or move the action into the menu.
- **Show at most 2 actions on a table row; the rest go into a "…" menu.** The common actions stay one click away and the row keeps its height.
- **Every example of a component that holds text has a long-text example.** That is the `overflow` state on the [States](/foundations/states/) page.
- **Pages longer than three screens get [Back to top](/components/back-to-top/).** The button shows past two screens of scrolling and moves focus back to the first heading; do not use it on short pages, in a dialog, a drawer or a scroll area of its own.

## Do and don't

The name gives way; the code, the number and the two main actions stay whole.

<!-- example: table-row -->

<!-- example: code-copy -->

<!-- example: description-clamp -->

<!-- example: truncated-id -->

<!-- example: too-many-actions -->

## Accessibility

- Cut text is still in the DOM in full, so screen readers read the whole name; `title` is for mouse users, never the only way to the full text.
- The "…" menu trigger is a button named for its row ("Thao tác khác: Tết Nguyên Đán 2027"), not a bare "…".
- The copy button has an `aria-label` saying what it copies, and shows only when JavaScript runs (`data-at-js-only`).
- Clamped text keeps its full content for screen readers; if the rest matters, offer a way to show it to everybody (a spoiler or a detail page).

## Extending

- **Text that changes width with the screen** (a sidebar that collapses): keep `data-at-text` on it, it re-checks on resize.
- **A list of tags that does not fit:** show the first few and a "+3" badge that opens the rest in a [Popover](/components/popover/).
- **A new kind of text:** decide from the Choosing table whether people compare it, identify a row with it, or read it; add a row to Anatomy.
