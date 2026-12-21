## Intent

Forms are where people put data into AdTRUE: a new DOOH campaign, a playlist, a screen's settings. A good form is read top to bottom once, filled without guessing, and when something is wrong it says where and what to do. The pattern below keeps every form in every product shaped the same, so people stop noticing the form and think about their campaign.

## Anatomy

1. **Field** ([Form field](/components/form-field/), `at-field`): label above, control, then a hint or an error under it.
2. **Group** ([Fieldset](/components/fieldset/), `at-fieldset` with a `legend`): fields that answer one question ("Lịch phát"). Long forms use one `at-card` per group, as in the form pattern.
3. **Layout**: one column (`at-stack at-stack--gap-4` between fields, `--gap-6` between groups). Two short related fields may sit side by side with `at-grid at-grid--cols-2`; they stack on phones.
4. **Error summary** (long forms only): an `at-alert at-alert--danger` above the form listing each error as a link to its field.
5. **Actions**: one row at the end, the primary submit button first (`at-btn--filled`), then secondary actions (`at-btn` default, or `at-btn--subtle at-btn--gray` for Cancel).

## Rules

- **Put the label above the control, in one column.** The eye moves straight down without zig-zagging, long Vietnamese labels have room, and the layout works unchanged on phones.
- **Always use a visible `label for`, never a placeholder as the label.** A placeholder vanishes as soon as people type, so they forget what the field was for.
- **Mark required fields with `at-field--required` plus the `required` attribute; when most fields are required, mark the few optional ones with "(không bắt buộc)" instead.** Marking the minority is quieter, and the attribute is what browsers and screen readers act on (the asterisk is decorative).
- **Show the error at the field: `aria-invalid="true"` on the control and an `at-field__error` linked with `aria-describedby`.** People fix errors where they look, and screen readers read the message when the field gets focus.
- **Write errors as what to do, not what went wrong** ("Nhập ngân sách từ 1.000.000 ₫", not "Giá trị không hợp lệ"). An instruction can be acted on; a verdict cannot.
- **On long forms, add an error summary at the top and move focus to it after submit.** When the first error is below the fold, people would otherwise think nothing happened.
- **Give the form exactly one filled button, the submit.** Filled colour means "the main action"; secondary actions are default or subtle so they never compete with it.
- **Group related fields in a `fieldset` with a `legend`.** The legend names the group for screen readers and splits a long form into chunks the eye can scan.

## Do and don't

Labels sit above their controls, the two required fields carry the asterisk, and the one optional field says so in its label.

<!-- example: labels-above -->

An error says what to do, carries an icon so it does not rely on colour, and is tied to the input with `aria-describedby`.

<!-- example: field-error -->

On a long form, a summary at the top links to each field in error.

<!-- example: error-summary -->

<!-- example: fieldset-actions -->

<!-- example: placeholder-label -->

<!-- example: error-color-only -->

<!-- example: two-primary -->

## Accessibility

- Every control has a `label for` matching its `id` (or, for a search box without a visible label, an `aria-label`).
- Hints and errors are linked with `aria-describedby`; when both exist list both ids, error first.
- Set `aria-invalid="true"` only after the person has tried to submit or left the field, not while they are still typing.
- After a failed submit, move focus to the error summary (`tabindex="-1"`) or, on a short form, to the first invalid field.
- Groups of checkboxes or radios use `fieldset` and `legend` (`at-checkbox__group`, `at-checkbox__legend`).
- Do not disable the submit button to signal errors: a disabled button cannot be focused and does not explain why. Validate on submit and point at the field.
- Use the right `type` and `inputmode` (`email`, `tel`, `inputmode="numeric"`) so phones show the right keyboard.

## Extending

- **Options that need explaining:** when each option needs a line of description (roles, plans, notification channels), use [Radio card](/components/radio-card/) or [Checkbox card](/components/checkbox-card/) (`at-radio-card`, `at-checkbox-card`) instead of radios with loose helper text.
- **A field the foundation has no control for** (for example a screen picker on a map): wrap your control in `at-field` with `at-field__label`, `at-field__hint` and `at-field__error`, give it an `id` the label points to, and set `aria-invalid` on it. The field frame is what makes it look and behave like AdTRUE.
- **Pick the control by the data**: exact numbers use `at-number-input`, free keywords `at-tags-input`, a date with time `at-datetimepicker`, a few short options `at-chip` or `at-radio`. A plain `at-input` for everything makes people format data by hand.
- **Common values of a field** ("7 ngày tới", "Sáng", "T2–T6"): put an `at-preset` row above or beside the fields ([Preset](/components/preset/)). Each button says in its hint what it fills in (15/12 – 21/12), and people can still edit the fields afterwards; never build the row from `at-tabs--pills` or subtle buttons, which read as plain text.
- **Inline edit of a single value** (renaming a playlist in a list): use [Inline edit](/components/inline-edit/) for one short text value whose change affects nothing but that record. Several fields, values with complex checks (dates, budgets) or changes that spread elsewhere get a full form. Never put an inline edit inside another form.
- **Picking a color:** a color that classifies data (screen groups, campaign status) comes from the fixed palette with [Swatch](/components/swatch/); a free color (brand color, text color on a layout) uses [Color picker](/components/color-picker/) (`at-color-picker`). A text color field sets `data-at-contrast-with` to the background color so people see the low contrast warning at once. The server stores the lower case hex the browser sends (`#5b3cc4`).
- **Mentioning a colleague:** a comment or note that should reach a person uses [Mentions](/components/mentions/) (`at-mentions`). The server notifies the ids in `mentions[]` and never looks names up again in the text, since two people can share a name. The hint under the field says "Gõ @ để nhắc đồng nghiệp".
- **Very long forms** (more than about three groups): split them into steps with `at-stepper`, one group per step, and keep the error summary per step.
- Do not invent floating labels, labels to the left of inputs, or a custom required marker. None exists in the foundation, and each makes forms in different products look and read differently.
