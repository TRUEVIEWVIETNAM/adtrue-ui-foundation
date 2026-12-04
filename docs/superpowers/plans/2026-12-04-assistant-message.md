# Tin nhắn trợ lý kiểu Claude Code: kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the assistant message so each tool step is a plain line, and the answer is the most prominent part.

**Architecture:**
- Change the default look of `at-tool-call`, `at-message--assistant`, `at-file-card` and `at-prose` in CSS.
- Add the `at-tool-call__title`, `__icon` and `__chevron` elements. Old markup keeps rendering correctly.
- React components render the new markup. HTML examples and their React twins must stay identical (parity test).

**Tech Stack:** CSS (`@layer`), React, Playwright (harness :4400), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-assistant-message-design.md`

## Global Constraints

- CSS variables start with `--at-`, classes with `at-`. No `http(s)://` resources.
- WCAG AA: text 4.5:1, icons and focus 3:1, in both light and dark (checked by `examples.spec.ts`).
- Names stay in English. Docs prose is in Vietnamese. Files in `ai/` are generated with `pnpm ai`.
- TDD. `pnpm check` must be green. Do not commit until asked.
- Do not rename existing classes. A `tool-call` without `__title`, or with the old `.at-status` dot, still renders correctly.

## Review Focus

1. **Old markup** (an `at-icon-tool` icon plus `.at-status` dot and text, with no `__icon`, `__title` or `__chevron`) must not break: no boxes, and the dot still shows. Test in Task 2.
2. **A long tool name with no spaces** must wrap rather than widen the column at 360px. `longtext.html` covers it. Task 2 adds an overflow check.
3. **A page with a Tailwind-style preflight** must still show list bullets inside `at-prose`. Test in Task 1.
4. **An assistant message with no `__actions`, or with no `__meta`**: the footer must not leave an empty column or an empty row. Test in Task 3.
5. **The `summary` focus ring** must be visible even though the step has no border. Task 2 asserts the outline.

---

### Task 1: Prose keeps its list bullets

**Files:**
- Modify: `packages/css/src/components/prose/prose.css`
- Test: `packages/css/test/browser/agent.spec.ts`

- [ ] **Step 1: Write the failing test** `"prose lists keep bullets under a preflight reset"`. Load `prose`. Inject `<style>ol,ul,menu{list-style:none;margin:0;padding:0}</style>` into `<head>` (unlayered, the way Tailwind preflight is). Then expect:
  - `.at-prose ul` has `listStyleType` `"disc"`;
  - `.at-prose ol` has `"decimal"`;
  - if the example has no `ol`, append one to `.at-prose` before measuring;
  - `paddingLeft` is `"24px"`.
- [ ] **Step 2:** `pnpm --filter @adtrue/css exec playwright test agent.spec.ts -g "preflight"` → FAIL (`none`).
- [ ] **Step 3:** In `prose.css`, give `.at-prose ul` `list-style: disc` and `.at-prose ol` `list-style: decimal`. A class selector outweighs the type selectors of the preflight; if the test shows the layer order still makes it lose, use a selector with higher specificity, not `!important`.
- [ ] **Step 4:** Run the test again → PASS.

### Task 2: Tool steps are plain lines

**Files:**
- Modify: `packages/css/src/components/tool-call/tool-call.css`, `tool-call/meta.ts`, `tool-call/examples/{basic,states,longtext}.html`
- Modify: `packages/react/src/components/tool-call.tsx`, `packages/react/examples/tool-call/*.tsx`
- Modify (tool-call markup only): `packages/css/src/components/chat/examples/{basic,states,longtext}.html` and `packages/react/examples/chat/*.tsx`
- Test: `packages/css/test/browser/agent.spec.ts`, `packages/react/test/agent.test.tsx`

**Interfaces:**
- Produces this markup (React renders exactly this):

```html
<details class="at-tool-call" data-state="done|running|error">
  <summary class="at-tool-call__summary">
    <span class="at-tool-call__icon" aria-hidden="true">
      <!-- done: check icon | error: alert-circle icon | running: <span class="at-spinner at-spinner--sm"></span> -->
    </span>
    <span class="at-sr-only">Công cụ: </span>
    <span class="at-tool-call__title">Tìm màn hình</span>          <!-- optional -->
    <span class="at-tool-call__name">list_screens</span>
    <span class="at-tool-call__status">Xong</span>                  <!-- no .at-status classes -->
    <span class="at-tool-call__time">0,4 giây</span>                <!-- optional -->
    <svg class="at-icon at-tool-call__chevron" …>chevron-right</svg>
  </summary>
  <div class="at-tool-call__detail"><pre class="at-tool-call__io">…</pre></div>
</details>
```

- React: `ToolCallProps` becomes `Omit<HTMLAttributes<HTMLDetailsElement>, "name" | "title">` and gains `title?: string`. All other props stay.

Steps:

- [ ] **Step 1: Replace the test** `"tool-call status is a dot plus text, not a colored block"` with `"tool-call steps are plain lines with a status icon"`. Load `tool-call/states.html` and check:
  - every `.at-tool-call` has `borderTopWidth` `"0px"` and a transparent background;
  - the gap between items of `.at-tool-call__group` is `"0px"`;
  - for each state, `.at-tool-call__icon` holds `use[href$="#at-icon-check"]`, `.at-spinner` or `use[href$="#at-icon-alert-circle"]`, and its `color` equals the token `--at-color-success-filled`, `--at-color-primary` or `--at-color-danger-light-text` (use the tokens the CSS uses; they must reach 3:1);
  - `.at-tool-call__status` is not empty;
  - for `done` the status is visually hidden (`clip` / 1px), and for `error` it is visible;
  - `.at-tool-call__title` has `fontWeight` 500;
  - `.at-tool-call__name` uses the mono font and the `--at-color-text-muted` colour.
- [ ] **Step 2: Add these tests.**
  - `"tool-call chevron turns when open; detail lines up after the icon"`: click the first summary; the chevron's `transform` is not `"none"`; `.at-tool-call__detail` starts at the same left (±1px) as `.at-tool-call__title`; the detail has no top border.
  - `"old tool-call markup still renders without a box"`: inject a `details.at-tool-call` built from the old markup (an `at-icon-tool` icon plus a `.at-status` dot and text, as in the current `states.html`) into `main`; the border is 0 and `.at-status__dot` is visible.
  - `"tool-call summary shows a focus ring"`: focus the summary with the keyboard; `outlineStyle` is `"solid"`.
  - `"long tool name wraps at 360"`: load `longtext.html` at 360px; `document.documentElement.scrollWidth` ≤ 360.
- [ ] **Step 3: React test** in `agent.test.tsx`:
  - `ToolCall status="error" title="Gửi lệnh"` renders `.at-tool-call__title` with that text, an `alert-circle` icon and `.at-tool-call__status` "Lỗi";
  - without `title`, no `.at-tool-call__title` is rendered;
  - `status="running"` renders `.at-spinner.at-spinner--sm` inside `__icon`.
- [ ] **Step 4:** Run `pnpm --filter @adtrue/css exec playwright test agent.spec.ts` and `pnpm --filter @adtrue/react test agent` → the new tests FAIL.
- [ ] **Step 5: Implement.**
  - CSS:
    - remove the border and radius from the step; the group gap is 0;
    - the summary has min-height 28px and padding 2px 0, with no horizontal padding;
    - `__time::before { content: "· " }` and no `margin-left: auto`;
    - icon colours follow `data-state`;
    - `.at-tool-call[data-state="done"] .at-tool-call__status` uses the sr-only pattern; error shows in danger-light-text; running shows in muted;
    - the chevron turns 90° under `[open]` and is muted;
    - `__detail` has no border and `padding-left` = icon width + gap (24px);
    - `__name` is muted when `__title` precedes it (`.at-tool-call__title ~ .at-tool-call__name`), otherwise text colour;
    - the focus outline stays.
  - React: pick the icon from `status`; drop `<Icon name="tool">` and `at-status`.
  - Examples: titles "Tìm màn hình", "Xuất báo cáo", "Gửi lệnh"; keep `longtext` with no title. Update the chat examples to the new tool-call markup.
  - Meta:
    - add `"title"`, `"icon"` and `"chevron"` to `elements`, and `"title"` to the optional list (follow how `freeElements` and the other metas are written);
    - rewrite the a11y line on status as "a status icon (check / spinner / alert) plus text, never color alone";
    - add a mistake: `bad` = `.at-tool-call` wrapped in `at-card`, `good` = bare `details`, `why` = "a step is a plain line; a box makes it compete with the answer".
- [ ] **Step 6:** Run the Playwright and React tests of Step 4, plus `pnpm --filter @adtrue/react test parity` → PASS.

### Task 3: Assistant message: avatar, footer row, spacing

**Files:**
- Modify: `packages/css/src/components/message/message.css`
- Modify: `packages/css/src/components/chat/examples/basic.html`, `packages/react/examples/chat/basic.tsx` (add a copy button to `__actions`: `at-icon-btn at-icon-btn--sm` with `aria-label="Sao chép"` and the `copy` icon, before `.at-feedback`)
- Test: `packages/css/test/browser/agent.spec.ts`

- [ ] **Step 1: Write the failing tests.**
  - `"assistant footer: meta left, actions right, one row"`: load `chat`. In the assistant message, the `.at-message__meta` and `.at-message__actions` boxes share the same vertical centre (±2px); the right edge of the actions is at the right edge of the message (±1px); the gap from the bottom of the body to the top of the meta is 8px (±1).
  - `"assistant footer without actions or meta leaves no empty row"`: load `message`, and in the assistant message remove `__actions` and then `__meta`. The message height must shrink by at least the height of what was removed, and `__body` keeps its full width (no empty column).
  - `"assistant avatar icon uses the brand color"`: the `color` of `.at-message--assistant .at-message__avatar` equals the token `--at-color-primary` (or primary-light-text if that is the token the CSS uses).
  - `"tool group sits 8px above the answer"`: in `chat`, the bottom of `.at-tool-call__group` to the top of the next sibling is 8px (±1).
- [ ] **Step 2:** Run `pnpm --filter @adtrue/css exec playwright test agent.spec.ts -g "assistant|tool group"` → FAIL.
- [ ] **Step 3: Implement in `message.css`.**
  - `.at-message--assistant`: columns `var(--at-space-8) minmax(0,1fr) auto`;
  - `__body` spans `2 / -1`;
  - `__meta` is in column 2, `__actions` in column 3 (sparse auto-placement puts them on one row); `align-self: center`;
  - a `__meta` that is the last child, or `__actions` with no `__meta`, still spans `2 / -1`; use `:has()` or sibling selectors as the test requires;
  - `row-gap` 8px between body and footer;
  - avatar `color: var(--at-color-primary)`;
  - `.at-message__body > .at-tool-call__group + *` has `margin-top: var(--at-space-2)`.
  - The user message stays as it is.
- [ ] **Step 4:** Run again → PASS. Run `pnpm --filter @adtrue/react test parity` → PASS.

### Task 4: File card: theme-icon tile and compact button

**Files:**
- Modify: `packages/css/src/components/file-card/file-card.css`, `file-card/meta.ts`, `file-card/examples/*.html`
- Modify: `packages/react/src/components/file-card.tsx`, `packages/react/examples/file-card/*.tsx`
- Modify (file-card part): `chat/examples/{basic,states,longtext}.html`, `packages/react/examples/chat/*.tsx`
- Test: `agent.spec.ts`, `packages/react/test/agent.test.tsx`

**Interfaces:**
- Icon tile markup: `<span class="at-file-card__icon at-theme-icon at-theme-icon--light" aria-hidden="true">` with a 20px icon inside.
- Compact action: `<a class="at-icon-btn at-icon-btn--sm at-file-card__action" href download aria-label="Tải về" aria-describedby="{id}">` holding the `download` icon.
- React: `FileCardProps` gains `compact?: boolean` (default `false`). The full action with its label stays as it is.

Steps:

- [ ] **Step 1: Write the failing tests.**
  - Playwright `"file card icon is a 32px light theme-icon tile"`: `.at-file-card__icon` is 32×32 and has the background colour of the token `--at-color-primary-light`.
  - Playwright `"compact file card action is an icon button with a name"`: in `chat`, `.at-file-card__action` has the class `at-icon-btn` and the accessible name "Tải về".
  - React test: `compact` renders `a.at-icon-btn[aria-label="Tải về"]` with no `.at-btn__label`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.**
  - In `file-card.css`, `.at-file-card__icon { --at-theme-icon-size: var(--at-size-control-sm) }` (32px; check the token, and if `control-sm` is not 32px use the token that is). Remove the old muted colour of the icon.
  - React: always render the tile; render the action according to `compact`.
  - Examples: `file-card/basic` keeps the labelled button and adds a compact case in `states.html`. The chat examples use `compact`.
  - Meta: add a line to `use` or `a11y` saying the compact action needs `aria-label` and `aria-describedby`.
- [ ] **Step 4:** Run → PASS, plus `parity`.

### Task 5: Docs, AI files and changeset

**Files:**
- Modify: `.changeset/transcoder-1-8.md`
- Generated: `ai/` (`pnpm ai`)
- Check: `guides/` if it mentions the tool-call status dot (`grep -rn "at-status" guides/ | grep -i tool`)

- [ ] **Step 1:** Add a Vietnamese paragraph to the changeset:
  - tool-call steps become plain lines with a status icon;
  - new `__title`;
  - assistant footer is one row;
  - prose keeps bullets under preflight;
  - file card `compact`.

  Note that the old markup still works.
- [ ] **Step 2:** Fix any guide that describes the old status dot or box (fix guides only if they do).
- [ ] **Step 3:** Run `pnpm ai`.
- [ ] **Step 4:** Run `pnpm check > .superpowers/check.log 2>&1; tail -40 .superpowers/check.log` → build, vitest, playwright and lint are all green. If `examples.spec.ts` reports contrast failures, fix the colour token (do not lower the threshold).
- [ ] **Step 5:** Open the docs page `/components/chat/` in both light and dark and take screenshots for the user.
