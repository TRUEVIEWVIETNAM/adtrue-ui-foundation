## Intent

Every AdTRUE screen waits on something: a list of 2.000 screens, a monthly report, a 300 MB video upload. Loading feedback tells people the product heard them and how long to wait, without making the page jump. AdTRUE has four tools for this, and the choice depends on two things: is this the first time the region loads (so nothing is on screen yet), and how long will it take.

## Anatomy

| Tool | Component | Use for |
|---|---|---|
| Skeleton | [Skeleton](/components/skeleton/) (`at-skeleton` in `at-skeleton-group`) | First load of a region whose layout is known: a card, a table, a list. |
| Spinner / busy button | [Spinner](/components/spinner/), [Button](/components/button/) with `aria-busy="true"` | A short wait inside a control after an action: exporting, checking a connection, loading options in a select. |
| Loading overlay | [Loading overlay](/components/loading-overlay/) (`at-loading-overlay` with `aria-busy="true"`) | Reloading a region that already shows data (a new filter, a new date range) and must not be used meanwhile. |
| Progress | [Progress](/components/progress/) (`at-progress`) | Long work whose length is known: uploads, syncing a playlist to 120 screens, imports. |

### Time thresholds

| Expected wait | Show |
|---|---|
| Under about 300 ms | Nothing. A flash of a spinner reads as a glitch. |
| About 300 ms to 10 s | Skeleton for a first load, busy button or spinner inside a control, overlay for a reload. Once shown, keep it at least about 500 ms so it does not flicker. |
| Over about 10 s, or length known | Progress with a text ("2/5 video · 40%") and, when possible, a way to cancel or to keep working while it runs. |

## Rules

- **Show nothing for waits under about 300 ms, then show the right indicator.** Most requests finish quickly, and a spinner that blinks for 100 ms looks like a bug.
- **Use a skeleton shaped like the content for a first load.** People see the layout before the data, and the page does not jump when the data arrives.
- **Keep the indicator where the work happens.** A busy button or an overlay on the reloading card tells people exactly what is busy; a full-page spinner blocks everything for one slow widget.
- **Keep the old data visible under a loading overlay when reloading.** People keep their place, and the page height does not collapse and grow back.
- **Use progress with a number for long work, and let people leave or cancel.** A spinner for two minutes looks frozen; "40%" and a cancel button give back control.
- **Reserve the final size of what is loading.** Layout shift moves buttons under the pointer and makes people click the wrong thing.
- **Mark the loading region with `aria-busy="true"` and a name, and give spinners `role="status"` with hidden text.** Screen readers otherwise meet silence or an empty block.

## Do and don't

The card already has its title; only the body is a skeleton, with as many lines as the real list usually has.

<!-- example: skeleton-list -->

After a click, the button itself says it is busy, keeps its width and ignores further clicks (`aria-busy="true"` turns off pointer events).

<!-- example: busy-button -->

Changing the date range reloads one card: the old numbers stay, dimmed, under the overlay.

<!-- example: overlay-reload -->

<!-- example: progress-upload -->

<!-- example: page-spinner -->

<!-- example: skeleton-unnamed -->

## Accessibility

- Skeleton groups have `role="region"`, `aria-busy="true"` and an `aria-label` ("Đang tải danh sách màn hình"); each `at-skeleton` is `aria-hidden`.
- Spinners have `role="status"` and hidden text in `at-sr-only` that says what is loading, not just "Đang tải" when the context is unclear.
- A busy button keeps its label (change it to the ongoing verb, "Đang xuất báo cáo") and has `aria-live="polite"` so the change is announced.
- Progress bars have `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a name; also show the number as text.
- Remove `aria-busy` when loading ends; screen readers then read the updated region.
- Animations slow down under `prefers-reduced-motion`; never use motion as the only signal.

## Extending

- **Skeleton for a new layout** (a stat strip, a media grid): compose `at-skeleton--text`, `--block` and `--circle` inside the same layout classes the real content uses (`at-grid`, `at-stats__item` cells). Do not set widths or heights inline; the real layout gives the size.
- **Loading inside a select or combobox**: show one disabled option or a line with `at-spinner--sm` in the listbox; do not spin the whole field.
- **Background work that outlives the page** (syncing 120 screens): start it, show a `at-notification` with a spinner ("Đang đồng bộ"), let people move on, and replace it with a success or error notification when it ends. See [Saving](/ui-patterns/saving/).
- **Indeterminate long work**: if the length is unknown but long, use a spinner plus text that updates ("Đã xử lý 1.204 bản ghi"), not a fake progress bar.
- Do not invent shimmer gradients, custom spinners or progress colours: the foundation's skeleton, spinner and progress already follow the theme, dark mode and reduced motion.
