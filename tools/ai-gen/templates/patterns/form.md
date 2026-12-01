---
components: [app-shell, page-header, card, form-field, input, textarea, multi-select, date-range-picker, time-picker, file-upload, grid, button, stack]
---
# Pattern: create / edit form

## Use when

- Creating or editing one record with several groups of fields (playlist, schedule, screen settings).
- For one or two fields, use a `dialog` instead of a page.

## Structure

1. `at-page-header` with the title ("Tạo playlist") and a one-line explanation. No primary action in the header: the form's own Save button is the primary action.
2. `<form class="at-stack at-stack--gap-6">`: one `at-card` per group of fields, `--at-space-6` apart. Each card: `at-card__header` with an h2, `at-card__body at-stack at-stack--gap-4` (fields `--at-space-4` apart).
3. Two short related fields side by side: `at-grid at-grid--cols-2` (they stack on phones).
4. Last: a row `at-stack at-stack--row at-stack--gap-2` (`--at-space-2`) with the primary submit button and a ghost Cancel link.

Pick the control by the data: an exact number → `at-number-input`; free-form keywords → `at-tags-input`; a password → `at-password-input`; a one-time code → `at-pin-input`; a date with a time → `at-datetimepicker`; a month → `at-monthpicker`; a few short options shown as pills → `at-chip` in `at-chip__group`.

Every control sits in `at-field` with a `<label for>`. Errors: the control gets `aria-invalid="true"` and `aria-describedby` pointing at `at-field__error`; hints use `at-field__hint`. Required fields: `at-field--required`.

## Skeleton

```html
<form class="at-stack at-stack--gap-6" method="post" action="save" novalidate>
  <section class="at-card" aria-labelledby="fm-basic">
    <header class="at-card__header"><h2 class="at-card__title" id="fm-basic">Thông tin chung</h2></header>
    <div class="at-card__body at-stack at-stack--gap-4">
      <div class="at-field at-field--required"><label class="at-field__label" for="pl-name">Tên playlist</label><div class="at-field__control"><input class="at-input" id="pl-name" name="name" required aria-invalid="true" aria-describedby="pl-name-e"></div><p class="at-field__error" id="pl-name-e">Không được để trống.</p></div>
    </div>
  </section>
  <div class="at-stack at-stack--row at-stack--gap-2">
    <button class="at-btn at-btn--filled" type="submit">Lưu playlist</button>
    <a class="at-btn at-btn--subtle at-btn--gray" href="list">Huỷ</a>
  </div>
</form>
```

## Mistakes

- MUST NOT use placeholders instead of labels.
- MUST NOT show errors only in color; the error text is required.
- MUST NOT disable the submit button to signal errors; validate and point at the field.
