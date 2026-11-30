# Eval result: drupal7-migrate, run 1 (30/11/2026)

- **Task:** `evals/drupal7-migrate/TASK.md` (convert the Tabler "demo" theme: page shell, screen list, FAPI form, custom CSS).
- **Agent:** fresh Claude Code subagent (general-purpose, session default model), given only `fixture/`, a copy of `ai/`, `TASK.md` and the `adtrue-ui` CLI in an isolated folder. No repo access, no reference solution.
- **Grader:** `pnpm --filter evals grade <output>`.

| Criterion | Result |
|---|---|
| check --migrate (no legacy class / variable / icon, no check error) | PASS |
| rendered page, list and form pass adtrue-ui check | PASS |
| structure kept and converted (app shell, at-table with data-label, at-field, all 6 fields) | PASS |
| CSS uses tokens only | PASS |

**Result: pass** (first attempt; the agent's own checker run: 4/4 files clean).

## Documentation gaps the agent reported (fixed after this run)

1. The Drupal sample files (`recipes/drupal7/*`) were not listed in `llms.txt`; `drupal7-tabler.md` pointed to "the migration recipe" for them.
2. The page-shell snippet in `drupal7-tabler.md` used `$sidebar_items`, the sample uses `$adtrue_menu`.
3. Helper functions in the sample `template.php` had no theme prefix (`adtrue_ui_*`), so two themes copying them would clash.
4. Only `page.tpl.php` got the sprite URL; other templates had to compute it.
5. No guidance for menus that carry Font Awesome names (`data-fa`); the `fa-tags` note told theme developers to edit `packages/icons/icons.json`, which they do not have.
6. Table inside a card was contradictory (map: plain at-table; card.md: `at-card--flush`).
7. Where to put `.at-root` was vague.
8. Pagination first/last-page state undocumented (deferred: component change).
9. Whether a theme may keep its own non-`at-` CSS classes was not stated.
