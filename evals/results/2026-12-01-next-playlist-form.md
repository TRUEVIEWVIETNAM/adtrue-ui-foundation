# Eval result: next-playlist-form, Mantine-style run (01/12/2026)

- **Task:** `evals/next-playlist-form/TASK.md`.
- **Agent:** fresh Claude Code subagent (general-purpose, session default model), given only the prepared folder (`fixture/`, `ai/`, `TASK.md`, `bin/adtrue-ui.mjs`) and `evals/PROMPT.md`. Docs: Mantine-style 1.0 (`ai/` generated 01/12/2026).
- **Grader:** `pnpm --filter evals grade next-playlist-form <output>/fixture --shots evals/results/shots/2026-12-01-next-playlist-form`.

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass** (first attempt). Server component only; `Button variant="filled"` submit and `variant="subtle" color="gray"` cancel link; screens as a `CheckboxGroup`.

## Documentation gaps the agent reported (open)

1. `page-header.md` React section shows a demo helper, not `PageHeader` parts.
2. Server-sent errors (`?error=`, Next 15 `searchParams` Promise) and their announcement.
3. Why the form pattern uses `novalidate`.
4. Form pattern lists `multi-select`; `multi-select.md` prefers a checkbox group for a few options.
5. Which element the DatePicker `<label for>` targets after JS.
6. `Stack` cannot render as `<form>`.
7. No 360 px check guidance.
8. `Card` default element not stated in the props table.
