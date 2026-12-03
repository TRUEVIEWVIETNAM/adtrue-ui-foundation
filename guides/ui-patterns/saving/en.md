## Intent

Saving is the moment people trust the product or stop trusting it. A campaign manager who edits a playlist for 120 screens needs to know three things at every moment: is my work saved, is it being saved, or did it fail. This page sets how AdTRUE products save (by a button or automatically), how they show each state, and how they protect work that is not saved yet.

## Anatomy

| Part | Component | Role |
|---|---|---|
| Save button | [Button](/components/button/) `at-btn--filled` at the end of the form | Explicit save; becomes busy with `aria-busy="true"` while saving. |
| Autosave status | [Status dot](/components/status-dot/) (`at-status`) near the title or the editor toolbar | "Đã lưu lúc 14:30", "Đang lưu…", "Chưa lưu được". |
| Saved, after a page change | [Alert](/components/alert/) `at-alert--success` under the page header | Confirms a save that redirected (POST, then GET `?saved=1`). Works without JavaScript. |
| Saved, staying on the page | [Toast](/components/toast/) `at-toast--success` | Confirms a small change made in place (reordering, a toggle). |
| Failed | [Alert](/components/alert/) `at-alert--danger` with a retry | Says what failed, keeps the data, offers "Thử lại". |
| Long or background saves | [Notification](/components/notification/) | Syncing to many screens: progress first, result after. |

### Explicit save or autosave

| Choose | When |
|---|---|
| Explicit save (button) | Creating a record, or changes that take effect on real screens or cost money: a campaign, a schedule, a budget. People want to review before it goes live, and saving is a decision. |
| Autosave | Drafts and small edits that are safe to keep at every step: playlist order, notes, a draft campaign not yet published. Losing work is worse than an extra save. |

Do not mix both on the same fields. An autosaving draft can still end with an explicit "Xuất bản" (publish) button, which is the decision.

## Rules

- **Use an explicit save button when the change goes live or costs money; autosave only drafts and safe edits.** People expect to confirm what reaches real screens, and expect not to lose a draft.
- **Show the saving state on the button itself with `aria-busy="true"` and an ongoing label ("Đang lưu playlist").** The feedback appears where they clicked, and `aria-busy` stops a second click.
- **Guard against double submit in code too, not only by the busy style.** Pressing Enter in a field can submit the form again; a second request may create a duplicate campaign.
- **After a save that changes page, show a success `at-alert` under the page header; use a toast only for small changes made in place.** The alert survives the redirect and works without JavaScript; a toast is gone after 5 seconds and is easy to miss.
- **When saving fails, keep the data, say what failed in an `at-alert--danger`, and offer "Thử lại".** Errors need an action, and retyping lost work is what makes people stop trusting the product.
- **Never show a save error only in a toast.** Toasts hide themselves, and errors must stay until the person has dealt with them.
- **Warn before leaving a page with unsaved changes, and only then.** Losing ten minutes of edits to a stray click is worse than one question; asking when nothing changed teaches people to ignore the question.
- **Show the time of the last autosave ("Đã lưu lúc 14:30").** A time proves the save happened; a lone tick does not say when.

## Do and don't

While the request runs, the button keeps its place and width, says what it is doing, and ignores further clicks.

<!-- example: save-busy -->

After the redirect, the success alert is the first thing under the page header. It names what was saved and what happens next.

<!-- example: saved-alert -->

When saving fails, the error stays on the page with a retry, and the form keeps every value the person typed.

<!-- example: save-failed -->

An autosaving editor shows one of these states at a time, in an `aria-live="polite"` region near the title.

<!-- example: autosave-status -->

For a small in-place change (dragging a video to a new position), a toast is enough.

<!-- example: saved-toast -->

<!-- example: busy-no-label -->

<!-- example: toast-error -->

### Leaving with unsaved changes

- Track whether the form differs from what was loaded (not just whether a field was touched).
- On browser navigation (closing the tab, reload), use the browser's own `beforeunload` prompt. Its text cannot be changed, which is fine.
- On in-app navigation (a sidebar link), ask with a [Confirm](/components/confirm/): title "Rời trang khi chưa lưu?", text saying what will be lost, buttons "Ở lại" (default, `autofocus`) and "Rời trang" (`at-btn--filled at-btn--danger`).
- With autosave there is nothing to warn about, unless a save is still running or has failed: then warn.

## Accessibility

- A busy button keeps a text label and has `aria-live="polite"`; never replace the label with only a spinner.
- The success alert uses `role="status"`, the error alert `role="alert"`. After a redirect the alert is part of the page on load, placed under the page header, so no focus move is needed.
- The autosave status sits in an `aria-live="polite"` region so changes are announced without stealing focus; announce failures, but do not announce every "Đã lưu" on each keystroke (debounce).
- Do not use `disabled` on the save button to prevent double submit: it removes the button from the tab order and screen readers lose their place. `aria-busy="true"` plus a guard in code does the job.
- The retry button is a real `button` in the form, so it works with the keyboard and without JavaScript.

## Extending

- **Saving several records at once** (applying a playlist to 120 screens): treat it as background work. Show an `at-notification` with a spinner, let people continue, then replace it with a success or danger notification that lists what failed ("3 màn hình chưa nhận lịch"). See [Loading](/ui-patterns/loading/).
- **Partial failure**: say how many succeeded and which failed, keep the failed ones selected, and offer a retry for those only.
- **Optimistic updates** (a toggle that saves instantly): show the new state at once, and if the save fails, put the old state back and show an error alert near the control.
- **Conflicts** (someone else edited the same campaign): show an `at-alert--warning` with who changed it and when, and let people reload or keep their version. Do not silently overwrite.
- The foundation has no "unsaved changes" component or JavaScript helper: use `beforeunload` and an `at-confirm` from your app code as described above. Do not invent a sticky save bar or a dirty-state badge.
