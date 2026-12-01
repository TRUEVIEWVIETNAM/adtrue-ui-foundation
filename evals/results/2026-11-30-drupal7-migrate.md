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

# Run 2 (30/11/2026, M5): pass

Same task with the M5 grader (adds axe WCAG 2.1 AA and no horizontal scroll at 360 px), fresh agent given only the prepared folder and `evals/PROMPT.md`.

| Criterion | Result |
|---|---|
| check --migrate | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure kept and converted | PASS |
| CSS uses tokens only | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass** (first attempt; checker: 4/4 files clean).

## Documentation gaps the agent reported (run 2)

1. `<a class="at-icon-btn">` (links) not shown → **fixed** in `icon-button.md`.
2. Pagination first / last page → **fixed** (inert span, see drupal7-list).
3. `pagination.md` props table labelled `PaginationList` → **fixed** (table is for the component named after the file).
4. Primary action and pagination inside a flush card not shown. (open)
5. How to wrap a flat FAPI form in a card. (open)
6. `adtrue_ui_forms` example used a form_id that is not the builder's name → **fixed** (docblock explains the form_id).
7. Font Awesome menu names said to be in migrate-map.json → **fixed** (they live in `ADTRUE_THEME_at_menu_icon()`).
8. Sample `page.tpl.php` had no `at-root` → **fixed** (on the shell, with a note on `html.tpl.php`).
