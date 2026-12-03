## Intent

Progressive disclosure shows what most people need now and keeps the rest one click away. It makes long forms and dense detail pages easier to scan. Every hidden thing is also a thing people may not find, so use it sparingly and only for content that is truly secondary.

| Tool | Use it for | Component |
|---|---|---|
| "Nâng cao" section in a form | Optional settings with sensible defaults | `at-accordion` with one item, or `<details>` |
| Accordion | Several independent sections people read one at a time (FAQ, grouped settings) | `at-accordion` |
| Spoiler | One long block of text where the start is enough for most people | `at-spoiler` |
| Hover card | A short, read-only preview of a linked object | `at-hover-card` |

## Anatomy

- **Control**: a `<summary>` (accordion, spoiler) or a link (hover card) whose label says what is behind it ("Nâng cao", "Xem thêm", the object name). A chevron shows that it opens.
- **Hidden content**: the panel, the rest of the text, or the preview.
- **Default state**: closed for optional content; open when the content holds an error, or when it is what people came for.

All three are built on native elements: `<details>` opens and closes without JavaScript, and a hover card degrades to its plain link.

## Rules

- **Never hide a required field.** People submit the form and get an error on a field they never saw, which feels like a trick.
- **Open any section that contains an error.** A collapsed error is invisible, so people cannot fix it; render the item with `open` when the server returns errors inside it.
- **Hide only what has a good default.** If most people must change a value, it belongs in the visible part of the form.
- **Name the control after what it reveals.** "Nâng cao" or "Lịch phát chi tiết" tells people whether to open it; "Thêm" or a bare icon does not.
- **Keep hover cards text-only.** A hover card cannot be reached by touch, and keyboard focus does not move into it, so any button inside it is unreachable for many people.
- **Do not nest disclosures.** An accordion inside an accordion hides content two levels deep, and people stop looking.

## Do and don't

The form shows the required fields; the optional rate, which has a good default, sits under "Nâng cao".

<!-- example: advanced-section -->

A long campaign description shows its first lines and "Xem thêm".

<!-- example: spoiler-description -->

A required date hidden in "Nâng cao": the form cannot be submitted, and the reason is out of sight.

<!-- example: required-hidden -->

An error inside a closed section: the field is invalid but nobody can see it.

<!-- example: error-hidden -->

Actions inside a hover card cannot be reached by keyboard or touch.

<!-- example: hover-card-actions -->

## Accessibility

- `<summary>` is the button: Enter and Space toggle it, and screen readers announce expanded or collapsed. Do not replace it with a `div`.
- With JavaScript, the spoiler turns its control into a button with `aria-expanded` and `aria-controls`; short content gets no button at all.
- `data-at-accordion="single"` (one open item at a time) needs JavaScript; without it every item opens on its own, which is fine.
- Hover cards open on hover and on keyboard focus of the link, but focus never moves into them; the link must lead to a page with the same information.
- When a form returns with errors, focus the error summary or the first invalid field, and make sure its section is open.

## Extending

- **"Nâng cao" in a long form.** Use one `at-accordion` item (or several, one per group) after the required fields and before the submit button. Inside, use the same `at-field` markup as the rest of the form. If the group has a name of its own, put an `at-fieldset` inside the panel.

<!-- example: faq-accordion -->

- **Detail pages.** Show the summary (status, key numbers) open; put rarely needed blocks (history, technical IDs) in accordion items further down. Use [Tabs](/components/tabs/) instead when sections are peers of equal weight.
- **Previews.** A hover card on an object link shows two or three facts (status, a number, the last update). For anything people act on, use a dropdown menu, a drawer or the object's own page.

<!-- example: hover-card -->

- **Read more in tables.** Do not put spoilers in table cells; truncate the text and link to the detail page, so rows keep one height.
- Do not invent custom collapsible panels, "show more" buttons that need JavaScript, or tooltips with rich content: `<details>`-based accordion and spoiler and the text-only hover card cover these cases and keep working without JavaScript.
