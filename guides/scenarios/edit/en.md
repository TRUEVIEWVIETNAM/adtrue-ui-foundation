## Intent

Editing changes a record that already exists and may already be in use: a playlist playing on screens, a campaign that is running. People need the current values in front of them, a clear idea of what the change will touch, and a safe way out if they change their mind.

Edit uses the same form as [Create](/scenarios/create/), with the values filled in. Keep the two forms identical in order and wording so people learn one layout.

## Flow

1. The person opens the record and chooses "Sửa" (from the detail page's action menu or a row action in a list).
2. The form opens with every field filled with the current value. Nothing is saved yet.
3. If the record is in use, a notice above the form says what saving will affect ("12 màn hình").
4. The person changes what they need. Fields not touched keep their value.
5. "Lưu …" saves once and returns to the record with a short confirmation; "Huỷ thay đổi" leaves without saving. If there are unsaved changes, leaving asks first.

## Rules

- **Prefill every field with the current value.** People edit by comparing against what is there; an empty field reads as "this will be erased".
- **Say what the change affects before saving.** A playlist edit reaches every screen that plays it, and people should not learn that after the fact.
- **Name the save button after the record.** "Lưu playlist" confirms what is being saved; "OK" or "Submit" does not.
- **Keep Cancel quiet.** Cancel is a subtle gray link so it never competes with the one filled save button.
- **Warn before discarding unsaved changes.** Losing ten minutes of reordering to a stray click is the most frustrating edit failure.
- **Edit in place only for one value.** Renaming one field inline is fine, with [Inline edit](/components/inline-edit/); several fields need the full form so validation and saving stay in one place.

## Do and don't

<!-- example: prefilled -->

<!-- example: scope-said -->

<!-- example: icon-no-label -->

<!-- example: vague-save -->

## Accessibility

- Icon-only row actions (move up, move down, remove) each have an `aria-label` that names the item: "Đưa Tết sum vầy 15s lên".
- After moving an item, keep focus on the same item's button so keyboard users can move it again.
- The scope notice uses `at-alert` with `role="status"`, so it is read but does not interrupt.
- Reordering works without JavaScript: each move button is a submit button with a `name` and `value`, and the server re-renders the list. Drag and drop, if added later, is an extra, never the only way.

## Extending

- **Lists of items inside a record** (videos in a playlist, screens in a group) are a [List](/components/list/) inside an `at-card at-card--flush`, with row actions as small [Icon button](/components/icon-button/)s in `at-list__actions`. The card header holds the add action as an `at-btn--light at-btn--sm`.
- **Removing an item from the list being edited** needs no confirmation: nothing is lost until the person saves. Deleting the record itself is a separate scenario, see [Delete](/scenarios/delete/).
- **Unsaved state:** say it in words in the page header description ("Có thay đổi chưa lưu") rather than with a coloured dot or a changed border.
- **Concurrent edits:** if the record changed since the form was opened, show an `at-alert--warning` above the form with what changed and a link to reload, instead of overwriting silently.

Do not invent a drag handle class, a "dirty" field style or a floating save bar. The foundation has none of these; use the classes above.

## AdTRUE example

Editing the playlist of one screen: the play order is a list with move and remove buttons, a notice says when the screen picks up the change, and the form ends with one save button.

<!-- example: playlist-editor -->
