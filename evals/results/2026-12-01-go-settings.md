# Eval result: go-settings, Mantine-style run (01/12/2026)

- **Task:** `evals/go-settings/TASK.md`.
- **Agent:** fresh Claude Code subagent (general-purpose, session default model), given only the prepared folder (`fixture/`, `ai/`, `TASK.md`, `bin/adtrue-ui.mjs`) and `evals/PROMPT.md`. Docs: Mantine-style 1.0 (`ai/` generated 01/12/2026).
- **Grader:** `pnpm --filter evals grade go-settings <output>/fixture --shots evals/results/shots/2026-12-01-go-settings`.

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass** (first attempt). The agent used a success `at-alert`, a card form, `at-select`, `at-switch` with `value="1"` and a filled submit button.

## Documentation gaps the agent reported (open unless marked)

1. `at-select` inside `at-field` with or without `at-field__control` (still open from run 1).
2. Whether a server-rendered `role="status"` message is announced after a redirect.
3. No phone-width (360 px) guidance in rules or patterns.
4. Pattern uses a relative `action`; not said that it is the app's route.
5. Unchecked switch posts nothing: `switch.md` explains it, but the Go recipe does not.
6. Saved message after redirect: `at-alert` vs the new `at-notification` not decided in the decision tree.
