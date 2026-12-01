# Eval result: go-settings, run 1 (30/11/2026)

- **Task:** `evals/go-settings/TASK.md` (settings block on a Go `html/template` page, no JavaScript, CSP `'self'`).
- **Agent:** fresh Claude Code subagent (general-purpose, session default model), given only the prepared folder (`fixture/`, `ai/`, `TASK.md`, `bin/adtrue-ui.mjs`) and `evals/PROMPT.md`.
- **Grader:** `pnpm --filter evals grade go-settings <output>/fixture --shots evals/results/shots/2026-11-30-go-settings`.

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass** (first attempt).

## Documentation gaps the agent reported

1. `components/switch.md` (do not use for form choices saved with a button) contradicts `patterns/settings.md` → **fixed**: switch is for on/off settings applied at once or saved.
2. `at-select` inside `at-field`: `form-field.md` wraps controls in `at-field__control`; the settings example and pattern do not.
3. Whether a switch sits in `at-field` or alone is not stated.
4. An unchecked switch posts nothing; no guidance on `value` → **fixed** in `switch.md`.
5. Server-rendered success message after POST → redirect → **fixed** in `alert.md` (place under the page header; no focus move).
6. Alert with only a title → **fixed** in `alert.md`.
7. Spacing between page header, page-level alert and card not stated.
8. Settings pattern requires `at-tabs`; not said whether one group may drop them.
9. `<form class="at-card">` is used by the example but `card.md` only says `<section aria-labelledby>`.
10. No guidance on checking 360 px / long values without JavaScript.
11. Time-zone labels: example shows friendly labels, data has IANA ids.
12. `llms.txt` did not describe the JSON output → **fixed**.

Items not marked fixed remain open.
