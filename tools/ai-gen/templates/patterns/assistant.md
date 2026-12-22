---
components: [chat, message, prose, code-block, tool-call, attachment, file-card, proposal, suggestions, feedback, composer, conversation-list, drawer]
---
# Pattern: AI assistant

## Use when

- A conversation with an AI assistant that answers about the company's data and can propose changes. Either a full page (`assistant`) or a panel docked on the right of any page (`assistant-panel`).

## Structure

- Page: `at-page-header`, then one `at-chat`. History (past conversations, `at-conversations`) opens in a `at-drawer` from the chat header.
- Panel, one of two ways:
  - In an app shell with a topbar (default): a topbar button with `data-at-panel-toggle` opens `at-shell__panel`, so people ask while they read the page.
  - When the assistant must stay in reach while scrolling, or the page has no topbar: an `.at-chat__launcher` button (`data-at-dialog-open`) opens an `at-drawer` whose body holds `at-chat at-chat--panel`; the chat header has the close button (`data-at-dialog-close`). The only floating button is `at-chat__launcher`, one per page.
- Inside `at-chat`: `at-chat__head` (h2 + icon tools), `at-chat__log` (`role="log"`, `aria-live="polite"`), `at-chat__foot` with the `at-composer` and a one-line note ("Trợ lý có thể sai…"). Messages are `--at-space-4` apart (from the log).
- An assistant answer (`at-message--assistant`) contains, in order: the tool steps (`at-tool-call__group`, plain lines, `--at-space-2` above the text; give each step an `at-tool-call__title` such as "Tìm màn hình"), the text (`at-prose`), produced files (`at-file-card`, compact download button in a chat), and any `at-proposal`, `--at-space-3` apart. Under it one footer row: `at-message__meta` on the left, `at-message__actions` (copy, `at-feedback`) on the right.

Behavior rules:

- While the answer streams, set `data-state="streaming"` on the message and `data-state="running"` on the composer (Send becomes Stop). Remove both when done.
- While any message streams, the log is `aria-busy="true"` so screen readers read the finished answer once, not every chunk. The chat behavior sets and removes it from `data-state="streaming"`; in React pass `streaming` to `Message` (and optionally to `ChatLog`). MUST NOT leave `aria-busy` on after the answer ends.
- Every user and assistant message names who speaks in its meta line: `<p class="at-message__meta"><span class="at-message__author">Bạn</span></p>` ("Trợ lý" for answers), also for messages you append at runtime. In React pass `author`.
- The log follows new text only while the reader is at the bottom; the chat behavior does this and shows a "Tin mới" button otherwise. MUST NOT force `scrollTop` yourself.
- Writes and commands the assistant wants to run MUST go through an `at-proposal` and run only after the user approves.
- Handle the composer's `at:submit` event (`detail.value`) to send the text, and call `event.preventDefault()` to say you handled it: the composer then cancels the native form submit and clears the box. If no listener cancels it, the form posts natively to its `action` with the text (the no-JS/server path) and the box is kept. In React, `Composer onSubmit` does this for you. Never read keystrokes yourself (Enter during IME composition must not send; Enter goes through `form.requestSubmit()`).
- Build new messages with full class names (`"at-message at-message--user"`), never by concatenating strings; `adtrue-ui check` can only verify full names.

## Skeleton

```html
<section class="at-chat" aria-labelledby="as-t" data-at-chat>
  <header class="at-chat__head"><h2 class="at-chat__title" id="as-t">Trợ lý AI</h2></header>
  <div class="at-chat__log" role="log" aria-live="polite" aria-label="Hội thoại" tabindex="0" aria-busy="true">
    <div class="at-message at-message--user"><div class="at-message__body"><p>Màn hình nào đang offline?</p></div><p class="at-message__meta"><span class="at-message__author">Bạn</span></p></div>
    <div class="at-message at-message--assistant" data-state="streaming"><div class="at-message__body"><p>Đang tìm</p></div><p class="at-message__meta"><span class="at-message__author">Trợ lý</span></p></div>
  </div>
  <div class="at-chat__foot">
    <form class="at-composer" method="post" action="ask" data-at-composer data-state="running">
      <label class="at-sr-only" for="as-q">Câu hỏi cho trợ lý</label>
      <textarea class="at-composer__input" id="as-q" name="message" rows="1"></textarea>
      <div class="at-composer__bar"><button class="at-btn at-btn--filled at-btn--sm at-composer__send" type="submit">Gửi</button><button class="at-btn at-btn--sm at-composer__stop" type="button">Dừng</button></div>
    </form>
  </div>
</section>
```

## Mistakes

- MUST NOT fill the user's bubble with brand purple; it uses the selected surface.
- MUST NOT add a spinner for streaming; the message state shows it.
- MUST NOT run an assistant-proposed change without the proposal's approval.
- MUST NOT use both the topbar panel and the launcher on one page.
- MUST NOT add your own offsets for the launcher: main, toasts and back-to-top already clear it.
