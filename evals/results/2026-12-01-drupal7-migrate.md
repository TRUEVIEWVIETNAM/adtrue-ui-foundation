# Eval result: drupal7-migrate, Mantine-style run (01/12/2026)

- **Task:** `evals/drupal7-migrate/TASK.md`.
- **Agent:** fresh Claude Code subagent (general-purpose, session default model), given only the prepared folder (`fixture/`, `ai/`, `TASK.md`, `bin/adtrue-ui.mjs`) and `evals/PROMPT.md`. Docs: Mantine-style 1.0 (`ai/` generated 01/12/2026).
- **Grader:** `pnpm --filter evals grade drupal7-migrate <output>/fixture --shots evals/results/shots/2026-12-01-drupal7-migrate`.

| Criterion | Result |
|---|---|
| check --migrate | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure kept and converted | PASS |
| CSS uses tokens only | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass** (first attempt).

## Documentation gaps the agent reported

1. Drupal recipe `status_messages` mapped warning to `alert-triangle` (a slip of the icon rename) → **fixed** (`warning`).
2. `migrate-map` notes still forbade tinted backgrounds and shadows → **fixed** (light badges, card `shadow-xs`).
3. `rules.md` good examples used `at-btn--primary` (no variant) → **fixed** (`at-btn--filled`).
4. `at-card--flush` example has a body; list pattern puts the table straight inside (open).
5. Pagination example used `?q=` while the Drupal recipe forbids `q` → **fixed** (`search=`).
6. `button.md` purpose named the old variants → **fixed**.
7. FAPI: wrapping top-level fields in a card, classes on `<form>`, a Cancel button (open).
8. Logo link in `at-sidebar__brand` (open).
9. Server-side page window with ellipses (open).
10. Table text said 13px → **fixed** (14px in table meta, typography docs, AT-TYPE-02 fix text).
11. `.info` / asset loading not required by the task (task scope).
