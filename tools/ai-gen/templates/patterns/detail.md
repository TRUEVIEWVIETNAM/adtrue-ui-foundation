---
components: [app-shell, page-header, status-dot, dropdown-menu, tabs, grid, card, description-list, timeline]
---
# Pattern: detail page

## Use when

- Showing one record (a screen, a playlist) with its attributes, related schedules and history.

## Structure

1. `at-page-header`: the record name as h1, its status (`at-status`) as the description, record actions in a `at-menu` (dropdown) aligned to the end. Destructive actions are `at-menu__item--danger`, after an `at-menu__separator`.
2. `at-tabs` for sibling sections (Thông tin, Lịch phát, Nhật ký). Tabs are links (`href="?tab=…"`) so they work without JavaScript.
3. In the first tab: `at-grid at-grid--cols-2` of `at-card`s (gap `--at-space-4` from the grid), each with an `at-dl` description list.
4. History: `at-timeline` in its own tab.

## Skeleton

```html
<div class="at-tabs" data-at-tabs>
  <nav class="at-tabs__list" aria-label="Chi tiết màn hình"><a class="at-tabs__tab" href="?tab=info" data-at-tab="tab-info" aria-current="page">Thông tin</a><a class="at-tabs__tab" href="?tab=log" data-at-tab="tab-log">Nhật ký</a></nav>
  <section class="at-tabs__panel" id="tab-info" aria-label="Thông tin">
    <dl class="at-dl"><div class="at-dl__row"><dt class="at-dl__term">Mã màn hình</dt><dd class="at-dl__detail">LED-HN-001</dd></div></dl>
  </section>
  <section class="at-tabs__panel" id="tab-log" aria-label="Nhật ký" hidden><!-- at-timeline --></section>
</div>
```

## Mistakes

- MUST NOT put record actions as a row of many buttons; one menu ("Thao tác") keeps the header calm.
- MUST NOT use tabs for steps of a process (use `stepper`).
