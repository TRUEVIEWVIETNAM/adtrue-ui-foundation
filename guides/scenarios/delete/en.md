## Intent

Deleting removes something people may not get back: a playlist, a media file, a screen from a group. The two failure modes are opposite: deleting by accident, and being asked "are you sure?" so often that the question stops meaning anything. The scenario balances them by the cost of a mistake.

Pick the safeguard by what is lost:

| Impact | Safeguard |
|---|---|
| Reversible, affects only the person (remove a filter, a draft item) | None, just do it |
| Reversible, affects others (remove a screen from a group, move media to trash) | Do it, then offer **Undo** |
| Irreversible or wide impact (delete a playlist used by 12 screens, delete a company) | Ask first with [Confirm](/components/confirm/) (`at-confirm`) |
| Both large impact and a short undo window | Confirm, then offer Undo |

## Flow

1. The person finds the delete action where it is hard to hit by accident: last in the record's action menu, after a separator, in danger colour.
2. If the impact is large, an `at-confirm` dialog names the object and the consequence. Focus starts on "Huỷ".
3. The person confirms with a button that repeats the verb ("Bỏ khỏi nhóm", "Xoá playlist").
4. The action runs once. The page updates (the row disappears, the count drops).
5. A notification states what happened and, when the action can be reversed, offers "Hoàn tác". After the undo window, the notice goes away; the trash or an audit log remains the way back.

## Rules

- **Name the object and the consequence in the confirmation.** "Bỏ LED 01 khỏi nhóm Hà Nội? Màn hình sẽ ngừng phát 3 chiến dịch" lets people check they picked the right thing.
- **Label the confirm button with the verb, never "Có" or "OK".** People scan buttons, not the question, so the button itself must say what it does.
- **Start focus on "Huỷ".** An Enter pressed out of habit should cancel, not delete.
- **Prefer undo over a confirmation for reversible actions.** A dialog on every removal trains people to click through it, which makes the dangerous one less safe.
- **Put the destructive action last, after a separator.** Distance and colour together prevent the stray click; colour alone fails for colour-blind people.
- **Say what happened after the delete.** The row disappearing silently leaves people unsure whether it worked or what was affected.

## Do and don't

<!-- example: menu-danger-last -->

<!-- example: undo-trash -->

<!-- example: vague-confirm -->

<!-- example: confirm-no-role -->

## Accessibility

- `at-confirm` is a `dialog` with `role="alertdialog"`, `aria-labelledby` (the title) and `aria-describedby` (the consequence). Put `autofocus` on the Cancel button.
- The danger button is identified by its text, not only by its red colour.
- The result notification uses `role="status"` so it is announced without moving focus. The Undo button sits inside it and is reachable by Tab.
- Without JavaScript, the confirmation is its own page: the delete action links to it, the dialog renders open in the page flow, "Huỷ" is a link back and the confirm button posts a form.
- After the deleted row disappears, move focus to a sensible neighbour (the next row, or the list heading), never to the top of the page.

## Extending

- **Bulk delete** (several rows selected in a [Data table](/components/table/)) uses the same `at-confirm`, with the count in the title ("Xoá 5 video?") and, when short, the names in the text.
- **Typing the name to confirm** is for the rarest, most destructive actions (deleting a company). Add an `at-field` with a labelled `at-input` inside the dialog's form; do not make it the default.
- **Undo window:** keep the notification until the person dismisses it or leaves the page; an auto-dismissing [Toast](/components/toast/) is acceptable only when its JavaScript adds the `at-toast__action` Undo button and keeps it visible long enough to read and press.
- **Soft delete:** when records go to a trash, say so in the result ("chuyển vào thùng rác") and say how long they stay.

The notification has no dedicated action slot: put the Undo `at-btn at-btn--subtle at-btn--sm` in a small form after `at-notification__text`, as in the examples. Do not invent a red banner or a countdown bar.

## AdTRUE example

Removing a screen from a group. The screen keeps existing, but it stops playing the group's campaigns, which affects advertisers, so the action asks first and then still offers Undo.

<!-- example: remove-confirm -->

<!-- example: remove-undo -->
