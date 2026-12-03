## Intent

Every message interrupts someone. Choosing the right container decides how much: an alert sits quietly in the page, a toast appears and leaves on its own, a dialog stops everything until people answer. Pick the lightest one that still does the job, and write it so people know what happened and what to do.

| Need | Use | Lives | Example |
|---|---|---|---|
| A fact about this page that stays true while people are here | `at-alert` in the page | Until the situation changes | "Chiến dịch sắp hết ngân sách" |
| The result of an action people just took | Toast (`at-toast`) | A few seconds, then gone | "Đã lưu playlist" |
| A longer, richer notice (title, text, icon), often from the system | Notification (`at-notification`) | Until dismissed, or a few seconds | "120 màn hình đã nhận lịch phát mới" |
| A decision people must make before going on | Confirm (`at-confirm`) or dialog (`at-dialog`) | Blocks until answered | "Dừng chiến dịch?" |

## Anatomy

- **Alert**: icon, `at-alert__title` (one line that says what happened), optional `at-alert__text` (what to do), optional close form. It sits right under the page header or next to the content it concerns.
- **Toast**: a status dot, one line of text (`at-toast__text`), an optional action link (`at-toast__action`, usually "Hoàn tác"), a close button. Toasts live in one `at-toaster` region at the corner of the screen.
- **Notification**: a theme icon, title and text, a close button that needs JavaScript (`data-at-js-only`).
- **Confirm**: icon, title as a question, one sentence of consequence, Cancel and the action named by its verb.

Severity is a colour modifier on each of them: `info`, `success`, `warning`, `danger`. The default look is the light variant (tinted background from `--at-color-<c>-light`, text from `--at-color-<c>-light-text`); `at-alert--filled` is for the rare message that must stand out above everything else on the page.

<!-- example: severities -->

## Rules

- **Use the lightest container that does the job.** Every step up (alert, toast, dialog) costs more attention, and people learn to dismiss messages that interrupt them for nothing.
- **Put errors that need action in the page, not in a toast.** A toast disappears after a few seconds, so people lose the instruction they need to fix the problem.
- **Show one toast at a time.** A pile of toasts covers the content and buries the error among the successes; group results into one message ("Đã lưu 5 màn hình, 1 lỗi") instead.
- **Say what happened, then what to do.** "Không tải được video. Chọn file MP4 dưới 500 MB." lets people act; "Đã xảy ra lỗi" does not.
- **Match colour to severity and never rely on colour alone.** Every message has an icon or dot and words that state the outcome, because colour is not seen by everyone.
- **Ask for confirmation only before something that cannot be undone.** If the action can be undone, do it at once and offer "Hoàn tác" in the toast; a confirm dialog on every click trains people to click through it.

## Do and don't

An alert about the page being viewed: it stays while the budget is low, says the number and the deadline, and what to do.

<!-- example: page-alert -->

The result of an action: one toast, past tense, with undo instead of a confirm dialog.

<!-- example: toast-result -->

A blocking decision: the question names the object, the text states the consequence, the button repeats the verb.

<!-- example: confirm-blocking -->

Five toasts at once cover the page; the one failure is easy to miss.

<!-- example: toast-stack -->

A message that only says "an error occurred" plus a technical code gives people nothing to act on.

<!-- example: vague-error -->

An alert without a role is not announced when it appears.

<!-- example: alert-no-role -->

## Accessibility

- `info` and `success` use `role="status"` (announced politely); `warning` and `danger` use `role="alert"` (announced at once). Toasts follow the same rule, and the toaster is a `role="region"` with a name ("Thông báo").
- A message added after page load must be inserted into a live region that already exists, or it is not read.
- Do not move focus to a toast or alert; move focus only into a dialog, and return it to the trigger when the dialog closes. In a confirm, autofocus the Cancel button so a stray Enter does not destroy data.
- Toasts that carry an action ("Hoàn tác") must stay long enough to reach with the keyboard, and pause while hovered or focused.
- After a POST and redirect, render the result as an `at-alert` at the top of the content: it is part of the page, so screen readers find it without any announcement.

## Extending

- **Flash message without JavaScript.** The toast needs JavaScript. Without it, the server renders the same message as an `at-alert` at the top of the next page (POST, redirect, GET with the message); see [Degraded experiences](/ui-patterns/degraded-experiences/).
- **Banner for the whole app** (maintenance, account suspended): `at-alert--banner` under the top bar, `info` or `warning`, once per page.
- **Progress of a long job** (uploading, syncing): an `at-notification` with an `at-spinner` in place of the icon, replaced by the result when it finishes; do not stack a new toast per step.
- **Batch results**: one message with counts ("Đã gỡ 12 màn hình, 2 màn hình lỗi") and a link to the failed ones, not one message per item.
- **Primary or gray messages**: `at-alert--primary` for product news, `at-alert--gray` for neutral notes; they carry no severity, so do not use them for errors.
- Do not invent new severity colours, custom toast positions or animated attention effects: the four severities and their tokens are the whole vocabulary, and new ones would mean nothing to people.
