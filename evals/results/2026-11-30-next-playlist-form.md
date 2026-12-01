# Eval result: next-playlist-form

- **Task:** `evals/next-playlist-form/TASK.md` ("new playlist" form, Next.js 15 App Router with `@adtrue/react`).
- **Agent:** fresh Claude Code subagent (general-purpose, session default model) per run, given only the prepared folder and `evals/PROMPT.md`.
- **Grader:** `pnpm --filter evals grade next-playlist-form <output>/fixture`.

## Run 1 (30/11/2026): fail → library bug found

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | FAIL: no labelled start date (input type=date) |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

The agent used the documented `DatePicker`. Its server render was a text input without a name plus an empty hidden ISO input, so before JavaScript ran the form submitted no date: a library bug (spec: basic function must not need JavaScript), not an agent mistake. HTML↔React parity had missed it because it compares after the behavior runs.

**Fixed:** `DatePicker` and `DateRangePicker` now server-render the native `<input type="date" name>` (the HTML no-JS version) plus a nameless hidden twin; the behavior upgrades that pair and React follows after mount (tests: `packages/js/test/date-ssr.test.ts`, "date pickers work before JavaScript runs" in `packages/react/test/components.test.tsx`). Re-grading run 1's unchanged output after the fix: pass.

### Documentation gaps the agent reported (run 1)

1. No checkbox group → **fixed**: `at-checkbox__group` / `at-checkbox__legend`, React `CheckboxGroup`, example "Checkbox group".
2. `multi-select.md` "2–5 options (use checkboxes)" contradicted the form example (MultiSelect, 3 options) → **fixed**: avoid line reworded.
3. `checkbox.md` "attaches the `?` behavior" → **fixed**.
4. Examples only show the always-invalid state; conditional `invalid` / `aria-describedby` not shown. (open)
5. No example reads Next 15 Promise `searchParams` or a `?error=` redirect. (open)
6. Whether `DatePicker` goes in `FormFieldControl`, and which input gets `required` / `aria-describedby`. (open)
7. `Card` default `as` not stated. (open)
8. `PageHeader` React examples imported a docs helper not in `ai/` → **fixed**: helper source shipped in the component file.
9. Example links are relative (`href="list"`). (open, minor)
10. Whether `FormFieldError` adds the error icon. (open)

## Run 2 (30/11/2026): fresh agent, after the run-1 fixes

| Criterion | Result |
|---|---|
| sources pass adtrue-ui check | PASS |
| rendered HTML passes adtrue-ui check | PASS |
| structure | PASS |
| accessibility (axe WCAG 2.1 AA, no horizontal scroll) | PASS |

**Result: pass.**

The agent used `CheckboxGroup` (three short options, per the reworded `multi-select.md`) and `DatePicker`, built the error state conditionally, and its checker run was clean on the first try.

### Documentation gaps the agent reported (run 2)

1. `CheckboxGroup` has no props table (only `Checkbox`'s). (open)
2. Whether `FormFieldError` adds the error icon. (open, also run 1)
3. No example of an error shown only sometimes (`invalid={…}`, conditional `aria-describedby`). (open, also run 1)
4. No page example for an app whose shell is in `layout.tsx`; no Promise `searchParams` example. (open)
5. `DatePicker` in `FormFieldControl` or not; where `required` / `aria-describedby` land. (open, also run 1)
6. `patterns/form.md` puts classes on a plain `<form>` while rules prefer component props; `Stack` has no `as="form"`. (open)
7. What to submit as checkbox values. (open, minor)
