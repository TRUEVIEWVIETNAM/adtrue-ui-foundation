## Intent

A list, table or panel with nothing to show is still a screen people have to understand. An empty state tells them why it is empty and what to do next, so they never stare at a blank area wondering whether the page is broken. There are three different reasons for emptiness, and each needs its own message and its own next action:

| Kind | When | Next action |
|---|---|---|
| Nothing yet (first use) | The account has no playlists, campaigns or screens yet | Create the first record |
| No results | A filter or search matched nothing | Clear or loosen the filters |
| Failed to load | The request failed or timed out | Retry |

## Anatomy

An empty state is one `at-empty` block placed where the content would be, under the page header, which stays in place:

- an icon (`width="40"`) from the same object family as the list (the `playlist` icon for playlists, `search` for search results);
- `at-empty__title`: one short line that names the situation ("Chưa có playlist");
- `at-empty__text`: one sentence that explains it or says what to do;
- `at-empty__actions`: one button or link that moves people forward.

A failed load is not an empty state: it is an error, shown as `at-alert` with `at-alert--danger` in place of the content, with a retry link.

## Rules

- **Always show the next action.** An empty area without a way forward is a dead end, and people leave the screen.
- **Say which kind of empty it is.** "Chưa có playlist", "Không tìm thấy màn hình" and "Không tải được" need different actions, so one generic "Không có dữ liệu" misleads.
- **Keep the page header, filters and search box visible.** People need to see the filter that caused "no results" to change it, and the header tells them where they are.
- **Use the filled button only for creating the first record.** On a no-results state the main job is to fix the filter, so "Xoá bộ lọc" is a default button and the page keeps a single filled action.
- **Show a failed load as an error, not as emptiness.** Saying "Chưa có chiến dịch" when the request failed tells people their data is gone.
- **Do not show an empty state while loading.** A flash of "Chưa có dữ liệu" before rows arrive is wrong information; show the skeleton until the answer is known.

## Do and don't

First use: the title names the object, the text explains the benefit, the main action creates the first record.

<!-- example: first-use -->

No results: the text repeats what was searched for, the action clears the filters.

<!-- example: no-results -->

Failed to load: a danger alert in place of the list, with what happened and a retry link that reloads the same URL.

<!-- example: load-failed -->

An empty table body says nothing; people cannot tell "nothing yet" from "still loading" from "failed".

<!-- example: bare-table -->

A title with no explanation and no action leaves people at a dead end.

<!-- example: no-next-step -->

## Accessibility

- The empty state is plain text in the page flow, so screen readers read it in order; do not hide it with `aria-hidden`.
- The icon is decorative (`aria-hidden="true"`); the title carries the meaning.
- When a filter or search runs without a page reload, announce the result count (for example "0 màn hình") in a `role="status"` region so screen reader users know the list became empty.
- The failed-load alert uses `role="alert"` so it is announced at once.
- The action is a real link or button with a verb label ("Tạo playlist", "Xoá bộ lọc", "Thử lại"), never "Bấm vào đây".

## Extending

- **Empty state inside a card or chart.** Put `at-empty` inside the card body; `at-chart` already has `at-chart__empty` for a chart with no data. Keep the card title so people know what is empty.
- **Empty state in a small panel** (a side list, a dropdown). Drop the icon and the action area, keep `at-empty__title` and `at-empty__text`; the action can be a plain link in the text.
- **Empty because of missing permission.** If people cannot see the records at all, that is a 403 page ([Result](/components/result/) with `at-result__code`), not an empty list; see [Degraded experiences](/ui-patterns/degraded-experiences/).
- **Two actions.** Use one filled action and, at most, one default button or link next to it ("Xem hướng dẫn"). More choices belong in the page itself.
- **Partly empty.** If one column or one widget has no data, write "Chưa có" or "—" in that cell instead of an empty-state block; a full empty state is for the whole list.
- Do not invent illustrations, custom empty-state classes or coloured backgrounds: the foundation has no illustration set, and `at-empty` is intentionally quiet so the action stands out.
