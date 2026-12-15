---
components: [app-shell, page-header, tabs, section-nav, card, form-field, input, select, switch, button]
---
# Pattern: settings

## Use when

- Company or user preferences grouped into a few sections.

## Structure

1. `at-page-header`: "Cài đặt" and who the settings apply to.
2. `at-tabs` as the sub-menu (one tab per group: Chung, Thông báo, Phát nội dung).
3. Each tab panel holds one `<form class="at-card">`: header (h2), body `at-stack at-stack--gap-4` for fields or `--at-space-3` (`at-stack--gap-3`) for a list of switches, footer with the primary "Lưu thay đổi".
4. One long form saved by one button (the settings of one object, e.g. a screen): no tabs. `at-grid at-grid--aside-main` holds `at-section-nav` (one link per group) and an `at-stack at-stack--gap-4` of `at-card`s, each with the id its link points to; the save button closes the form.
5. On/off options that apply on save are `at-switch` with a visible label; choices are `at-select` inside `at-field`.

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

## Mistakes

- MUST NOT save a whole page of unrelated settings with one button; one form per card.
- MUST NOT use a checkbox for a setting that reads as on/off; use `at-switch`.
