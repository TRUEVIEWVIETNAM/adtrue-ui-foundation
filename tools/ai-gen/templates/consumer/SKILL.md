---
name: adtrue-ui
description: Build or change any UI (page, screen, template, component, form, table, dialog, CSS) with the AdTRUE UI design system and check it with adtrue-ui check. Use whenever the task touches HTML, JSX/TSX, PHP/Blade/Go templates or stylesheets in this project.
---

# AdTRUE UI

The design system's files are in `{{AI_DIR}}/` (start at `{{AI_DIR}}/llms.txt`). Follow this loop for every UI change:

1. **Read.** Pick the page type in `{{AI_DIR}}/decision-tree.md`, read its pattern in `{{AI_DIR}}/patterns/`, then every component file the pattern lists (`{{AI_DIR}}/components/<name>.md`). For your stack, read `{{AI_DIR}}/recipes/`.
2. **Build.** Copy the canonical HTML or React from the component files. Use only classes in `{{AI_DIR}}/components.json` and semantic tokens in `{{AI_DIR}}/tokens.md`; no hex colors, no px outside tokens, no inline styles, no new `at-` classes.
3. **Check.** Run `{{CHECK_CMD}} <files you changed> --format json` (this is `adtrue-ui check`).
4. **Fix.** Fix each finding by its rule ID in `{{AI_DIR}}/rules.md` and run the check again. Repeat until it reports 0 errors. Never disable a rule or work around the checker.

Rules broken most often:

{{TOP_RULES}}
