# Eval result: drupal7-list

- **Task:** `evals/drupal7-list/TASK.md` (screen list with GET filters, paging and empty state in a Drupal 7 template).
- **Agent:** fresh Claude Code subagent (general-purpose, session default model) per run, given only the prepared folder and `evals/PROMPT.md`.
- **Grader:** `pnpm --filter evals grade drupal7-list <output>/fixture`.

## Run 1 (30/11/2026): fail

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | FAIL (grader bug, see below) |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | FAIL: `aria-prohibited-attr` on the first page's prev/next |

- **Grader bug (fixed):** the agent tied the status select and the submit button to the filter form with `form="screen-filters"` (valid HTML, works without JavaScript); the structure criterion only looked inside the `<form>`. Test: "controls tied to the filter form with form= count as part of it".
- **Library / docs gap (fixed):** pagination had no first / last page state, so the agent guessed `<a aria-disabled="true">` without href, which axe rejects. Now documented and built in: an inert `<span class="at-pagination__prev" aria-hidden="true">` (dimmed), React `Pagination` renders it from `page` / `count`, a "First page, filters kept" example, two mistakes in `pagination.md`.
- **Eval design (fixed):** the fixture shell printed its own `<h1>` header while the task asked the content for one; the shell now prints its header only when `$title` is set, and TASK.md says so.

### Documentation gaps the agent reported (run 1)

1. Two h1s (shell header + content header) → **fixed** in the eval fixture (see above).
2. Search box plus other filters in one GET form without JavaScript (at-search is its own form). (open; the `form=` attribute works)
3. No pagination disabled state → **fixed**.
4. Paging links keeping filters, `hrefFor` undocumented → **fixed** (a11y line, mistake, prop description).
5. No filter submit button in the list pattern. (open)
6. Row edit action: link vs icon button, its label → **fixed** in `icon-button.md` (`<a class="at-icon-btn">`, label names the row).
7. Empty state "no results" example still offers "Tạo playlist". (open)
8. Count wording when only one page of data is known. (open, task-specific)
9. No content-template example of escaping and building paging URLs. (open)

## Run 2 (30/11/2026): fresh agent, after the run-1 fixes

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass.**

The agent used the documented inert span for prev / next on the first and last page, kept `q` and `status` in every paging link, tied the status select and the "Lọc" button to the search form with `form=`, and used a secondary "Xoá bộ lọc" link in the empty state.

### Documentation gaps the agent reported (run 2)

1. One GET filter form with several controls (search + selects + submit) is still not documented; `examples/html/list.html` has no submit, so its status filter only works with JavaScript. (open, also run 1)
2. Aligning the submit button with a labelled field: `at-stack` has no end / baseline alignment. (open)
3. `adtrue.css` is not in `ai/`, so agents cannot check 360 px themselves. (open)
4. online / offline → status tone mapping not stated. (open)
5. Repeated row action links need distinct names (table.md). (open; icon-button.md now says it)
6. **Drupal 7 routes on `$_GET['q']`**: a filter named `q` overrides the router path with clean URLs → **fixed**: the Drupal recipe warns (use `search` / `keys`). The eval keeps `q` because it renders the template without a router.
7. `empty-state.md` "no results" example offers a primary "Tạo playlist". (open, also run 1)
