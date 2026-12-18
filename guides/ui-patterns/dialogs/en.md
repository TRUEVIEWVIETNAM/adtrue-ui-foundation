## Intent

An overlay interrupts the page. Picked well, it keeps people on their task: a quick "are you sure" next to a button, a short form that ends where it started, a detail that leaves the list in view. Picked badly, it stacks windows, hides the save button or makes a permanent delete one careless click. This page says which overlay fits which job and how every overlay opens, closes and lays out its buttons.

## Anatomy

| If… | Use |
|---|---|
| people confirm something that cannot be undone | [Confirm](/components/confirm/) |
| people quickly confirm a small action, right next to its button | [Popconfirm](/components/popconfirm/) |
| a short task with few fields must be finished before going back to the page | [Dialog](/components/dialog/) |
| a longer form, or a detail viewed while keeping the list in context | [Drawer](/components/drawer/) |
| a work area used side by side with the page, which stays usable | the right panel of the [App shell](/components/app-shell/) |
| short information without any action | [Popover](/components/popover/) or [Toggletip](/components/toggletip/) |
| a task of several steps that needs its own URL to share or come back to | its own page |

Every dialog and drawer has the same three parts: a header with the title and a close button, a body that scrolls, and a footer with the actions that stays in place.

## Rules

- **Never open a dialog from a dialog.** The only exception is the [Confirm](/components/confirm/) that asks before closing with unsaved changes.
- **The title is a verb plus a noun, the same as the button that opened it** ("Thêm màn hình" opens "Thêm màn hình").
- **Buttons follow [Common actions](/ui-patterns/common-actions/):** secondary first, main last, one filled button.
- **Size by content:** `at-dialog--sm` for confirmations, `at-dialog--md` for forms, `at-dialog--lg` for a table or a preview. Below 600px a dialog covers the screen.
- **The body scrolls; the header and the footer stay.** The main action is always in view.
- **Esc, the close button and a click outside never drop typed data silently.** With unsaved changes, ask with a [Confirm](/components/confirm/).
- **Never open a dialog by itself when a page loads.** The one exception is an expired session.
- **Focus goes to the first field when it opens, or to the least dangerous button of a confirmation;** it goes back to the opening button when it closes.

## Do and don't

<!-- example: confirm-delete -->

<!-- example: popconfirm-remove -->

<!-- example: dialog-add -->

<!-- example: drawer-detail -->

<!-- example: nested-dialog -->

<!-- example: long-form-sm -->

<!-- example: popconfirm-delete -->

## Accessibility

- Dialogs are native `<dialog>` elements opened as modals: focus stays inside, the page behind is inert and Esc closes them. A confirmation is `role="alertdialog"` with `aria-describedby` on its text.
- Each overlay is named by its title through `aria-labelledby`; the opening button has `aria-haspopup="dialog"`.
- The right panel is not modal on wide screens (Tab can leave it); below 768px it covers the screen and keeps focus inside.
- A popover or toggletip holds no action and no form field: anything people must act on goes in a dialog.

## Extending

- **A new kind of overlay** (a sheet from the bottom, a full-screen editor): add it to the table above with the job it does and the overlay it replaces, then build it from [Dialog](/components/dialog/) or [Drawer](/components/drawer/).
