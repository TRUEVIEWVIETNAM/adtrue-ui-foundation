---
components: [app-shell, page-header, empty-state, result, button]
---
# Pattern: empty and error pages

## Use when

- A list has no records yet (empty state), or the page cannot be shown (403, 404, 500).

## Structure

- Empty: keep the page header (title of the list), then one `at-empty` with a large icon (`width="40"`), a title, one sentence, and actions: the primary action that creates the first record, optionally a ghost link to help.
- Errors: inside the app shell when the user is signed in, `at-result` in `<main>`: the code (`at-result__code`, in place of the icon), the h1 title, one sentence of what to do, and a primary link back to the dashboard. Margins come from the component (`--at-space-12` top and bottom).

## Skeleton

```html
<div class="at-empty"><svg class="at-icon" width="40" height="40" aria-hidden="true" focusable="false"><use href="../adtrue-ui/icons/sprite.svg#at-icon-playlist"/></svg><p class="at-empty__title">Chưa có playlist</p><p class="at-empty__text">Tạo playlist đầu tiên để bắt đầu lên lịch phát.</p><div class="at-empty__actions"><a class="at-btn at-btn--filled" href="new">Tạo playlist</a></div></div>
<section class="at-result" aria-labelledby="err-404"><p class="at-result__code">404</p><h1 class="at-result__title" id="err-404">Không tìm thấy trang</h1><p class="at-result__text">Đường dẫn có thể đã thay đổi.</p><div class="at-result__actions"><a class="at-btn at-btn--filled" href="dashboard">Về trang tổng quan</a></div></section>
```

## Mistakes

- MUST NOT show a bare table with no rows; use the empty state.
- MUST NOT show stack traces or technical codes beyond the HTTP status.
