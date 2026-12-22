---
components: [app-shell, page-header, tabs, section-nav, card, form-field, input, select, switch, button, form-actions, list, confirm]
---
# Pattern: settings

## Use when

- Company or user preferences grouped into a few sections.

## Structure

1. `at-page-header`: "Cài đặt" and who the settings apply to.
2. `at-tabs` as the sub-menu (one tab per group: Chung, Thông báo, Phát nội dung).
3. Each tab panel holds one `<form class="at-card">`: header (h2), body `at-stack at-stack--gap-4` for fields or `--at-space-3` (`at-stack--gap-3`) for a list of switches, footer with the primary "Lưu thay đổi".
4. One long form saved by one button (the settings of one object, e.g. a screen): no tabs. `at-grid at-grid--aside-main` holds `at-section-nav` (one link per group) and an `at-stack at-stack--gap-4` of `at-card`s, each with the id its link points to; the form ends with `at-form-actions at-form-actions--sticky at-form-actions--card` ("Lưu cấu hình"), a save bar that looks like one of the cards.
5. On/off options that apply on save are `at-switch` with a visible label; choices are `at-select` inside `at-field`.
6. Danger zone: actions that cannot be undone (delete logs, reset screens) sit in one `at-card at-card--flush at-card--danger` titled "Vùng nguy hiểm", after the form and its save button, outside every `<form>`. One `at-list` row per action: the action in bold, one line saying the consequence, and an `<a class="at-btn at-btn--outline at-btn--danger">` whose `href` is the server's confirm page; with JavaScript `data-at-dialog-open` opens [Confirm](../components/confirm.md) instead.

## Skeleton

```html
<form class="at-card" method="post" action="settings" aria-labelledby="set-notify-t">
  <header class="at-card__header"><h2 class="at-card__title" id="set-notify-t">Gửi thông báo khi</h2></header>
  <div class="at-card__body at-stack at-stack--gap-3">
    <label class="at-switch"><input class="at-switch__input" type="checkbox" role="switch" name="notify_offline" checked><span class="at-switch__track"></span><span class="at-switch__label">Màn hình offline quá 15 phút</span></label>
  </div>
  <footer class="at-card__footer"><button class="at-btn at-btn--filled" type="submit">Lưu thay đổi</button></footer>
</form>
```

Danger zone, after the forms:

```html
<section class="at-card at-card--flush at-card--danger" aria-labelledby="set-dz-t">
  <header class="at-card__header"><h2 class="at-card__title" id="set-dz-t">Vùng nguy hiểm</h2></header>
  <ul class="at-list" aria-labelledby="set-dz-t">
    <li class="at-list__item"><div class="at-list__body"><span class="at-list__title">Xoá nhật ký gọi playlist</span><span class="at-list__meta">Chạy riêng, không hoàn tác</span></div><div class="at-list__actions"><a class="at-btn at-btn--outline at-btn--danger" href="/settings/logs/delete" data-at-dialog-open="set-dz-logs" aria-haspopup="dialog">Xoá nhật ký</a></div></li>
  </ul>
</section>
<dialog class="at-dialog at-dialog--sm at-confirm" id="set-dz-logs" role="alertdialog" aria-labelledby="set-dz-logs-t" aria-describedby="set-dz-logs-d">
  <h2 class="at-confirm__title" id="set-dz-logs-t">Xoá nhật ký gọi playlist?</h2>
  <p class="at-confirm__text" id="set-dz-logs-d">Mọi lượt gọi playlist đã ghi sẽ mất khỏi báo cáo. Không thể hoàn tác.</p>
  <div class="at-confirm__actions"><button class="at-btn" type="button" data-at-dialog-close autofocus>Huỷ</button><button class="at-btn at-btn--filled at-btn--danger" type="button">Xoá nhật ký</button></div>
</dialog>
```

## Mistakes

- MUST NOT save a whole page of unrelated settings with one button; one form per card.
- MUST NOT use a checkbox for a setting that reads as on/off; use `at-switch`.
- MUST NOT put a destructive action inside the settings form or next to its save button.
- MUST NOT run a destructive action without Confirm.
