## Intent

Creating adds one new record: a campaign, a playlist, a screen group, a user. People arrive with an idea of what they want and leave with a record that exists and that they can find again. The screen must make three things obvious: what is required, what went wrong, and where the new record is once it is saved.

Choose the container by size. One or two fields (a group name) fit in a `dialog`. Several groups of fields (a campaign) get their own page with a [Page header](/components/page-header/) and one [Card](/components/card/) per group, as in [Forms](/ui-patterns/forms/).

## Flow

1. The person presses the create action ("Tạo chiến dịch"). It is the one filled button in the page header of the list.
2. The form opens with sensible defaults already filled (today's date, the company's usual budget step) and the first field ready to type.
3. The person fills the fields. Validation runs when a field loses focus and again on submit, never on every keystroke.
4. On submit with errors, the page stays, focus moves to the first invalid field, and every error is written under its field.
5. On success, the record is saved once (the button is busy while the request runs), the person lands on the new record's detail page, and a short confirmation says what was created.

## Rules

- **Label every field above the control.** A label stays visible while typing, so people never lose track of what a field means.
- **Ask only for what is needed to create the record.** Every extra field is a reason to abandon the form; the rest can be edited later.
- **Write errors as the action to take, under the field.** "Nhập tên chiến dịch" tells people how to fix it, a red border alone does not.
- **Keep the submit button enabled and validate on submit.** A disabled button hides the reason, while a submitted form can point at the exact field.
- **Use one filled button, named with the verb and the object.** "Tạo chiến dịch" says what happens; a second filled button would compete for attention.
- **Land on the created record.** People want to check or continue what they just made, not search for it in a list.

## Do and don't

<!-- example: error-says-what -->

<!-- example: one-primary -->

<!-- example: placeholder-label -->

<!-- example: disabled-submit -->

## Accessibility

- Every control sits in `at-field` with a `label for`; required fields carry `required` and `at-field--required`.
- An invalid control has `aria-invalid="true"` and `aria-describedby` pointing at its `at-field__error`, so the error is read with the field.
- On a failed submit, move focus to the first invalid field; do not rely on scrolling alone.
- Group related inputs (a date range) in a `fieldset` with a `legend`, as [Date range picker](/components/date-range-picker/) does.
- The form posts normally without JavaScript; client-side checks only make it faster.

## Extending

Build new create forms from the [Forms](/ui-patterns/forms/) skeleton: `at-page-header`, then a `form` with `at-stack at-stack--gap-6`, one `at-card` per group, fields `at-stack--gap-4` apart, and a final row with the filled submit button and a subtle gray Cancel link.

- **Choose the control by the data:** an exact number is [Number input](/components/number-input/), a period is [Date range picker](/components/date-range-picker/), several items from a known list is [Multi-select](/components/multi-select/), a code is [Pin input](/components/pin-input/).
- **Units go in the label** ("Ngân sách (₫)") because the input has no prefix or suffix slot; do not paint a currency sign inside the field.
- **Long forms:** split into cards first. Use a [Stepper](/components/stepper/) only when a later step really depends on an earlier answer.
- **Save as draft** is the default `at-btn` next to the filled one, never a second filled button.
- **After saving,** confirm with a [Toast](/components/toast/) on the record page, as described in [Saving](/ui-patterns/saving/).

Do not invent a sticky footer bar, a coloured section header or a custom required asterisk: `at-field--required` already draws the marker.

## AdTRUE example

Creating a DOOH campaign: name, running dates, budget in dong (₫) and the screen groups it plays on. The budget is still empty, so it shows the error that will appear after a submit.

<!-- example: campaign-form -->
