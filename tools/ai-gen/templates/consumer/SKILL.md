---
name: adtrue-ui
description: Build or change any UI (page, screen, template, component, form, table, dialog, CSS) with the AdTRUE UI design system and check it with adtrue-ui check. Use whenever the task touches HTML, JSX/TSX, PHP/Blade/Go templates or stylesheets in this project, and to check for or upgrade to a new version of AdTRUE UI.
---

# AdTRUE UI

The design system's files are in `{{AI_DIR}}/` (start at `{{AI_DIR}}/llms.txt`; for a view nothing covers, read `{{AI_DIR}}/foundations/principles.md` and the closest UI pattern or scenario). Follow this loop for every UI change:

1. **Read.** Pick the page type in `{{AI_DIR}}/decision-tree.md`, read its pattern in `{{AI_DIR}}/patterns/`, then every component file the pattern lists (`{{AI_DIR}}/components/<name>.md`). For your stack, read `{{AI_DIR}}/recipes/`.
2. **Build.** Copy the canonical HTML or React from the component files. Use only classes in `{{AI_DIR}}/components.json` and semantic tokens in `{{AI_DIR}}/tokens.md`; no hex colors, no px outside tokens, no inline styles, no new `at-` classes.
3. **Check.** Run `{{CLI}} check <files you changed> --format json` (this is `adtrue-ui check`).
4. **Fix.** Fix each finding by its rule ID in `{{AI_DIR}}/rules.md` and run the check again. Repeat until it reports 0 errors and resolve layout warnings (`AT-TOPBAR-01`, `AT-ACTIONS-01`, `AT-DATE-01`). Never disable a rule or work around the checker.

Rules broken most often:

{{TOP_RULES}}

## Upgrading AdTRUE UI

When asked to check for or install a new AdTRUE UI version (AdTRUE UI is not on the npm registry: never use `npm outdated` / `npm view` or install `@adtrue/*` or `adtrue-ui` from npm):

1. **Check.** Run `{{CLI}} outdated` at the project root. Exit 0 = up to date; exit 1 = it lists the newer version and its release notes.
2. **Upgrade.** Run `{{CLI}} upgrade` (or `--to <version>`). It moves every `@adtrue/*` package to one version and installs it, or unzips the new dist folder next to the old one and repoints the templates.
3. **Refresh.** Run the `init` command it prints (from the new version) so this skill and the AGENTS.md block match the new release.
4. **Migrate.** Run the `check <source folders> --migrate` command it prints, apply every breaking change in the release notes, and fix findings until 0 errors. Then run the project's own build and tests.
