# Eval result: drupal7-list, Mantine-style runs (01/12/2026)

- **Task:** `evals/drupal7-list/TASK.md`.
- **Agent:** fresh Claude Code subagent per run (general-purpose, session default model), given only the prepared folder and `evals/PROMPT.md`. Docs: Mantine-style 1.0.
- **Grader:** `pnpm --filter evals grade drupal7-list <output>/fixture --shots evals/results/shots/2026-12-01-drupal7-list`.

## Run 1: fail (structure)

The task asked for a search filter named `q`; `recipes/drupal7-tabler.md` (since M5) says MUST NOT name a GET filter `q` in Drupal 7. The agent followed the recipe (`search`) and the grader failed it. **Fix:** the task, grader, render stub and solution now use `search`. Results are not comparable 1:1 with the 30/11 runs.

## Run 2: pass

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

## Documentation gaps reported (both runs, open)

1. One GET filter form holding `at-search`, selects and a submit button (agents used the `form=` attribute); still undocumented.
2. `examples/html/list.html`: status as `at-badge` (pattern defaults to `at-status`), `name="q"`, separate controls, paging without filters.
3. `data-at-longtext` (a test hook) appears in some docs examples, unexplained.
4. What goes in `at-table__actions`.
5. Count line when only the current page is known.
6. Empty-state "no results" action; the States example pairs it with a filled "Tạo playlist".
7. Filter-row alignment (label vs. no label) has no stack modifier; phone-width guidance.
8. `status-dot.md` basic example uses `<ul>`/`<li>`.
9. No Drupal 7 guidance for non-FAPI templates (escaping, query strings, `theme('pager')`).
