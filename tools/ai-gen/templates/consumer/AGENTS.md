## UI: AdTRUE UI design system

Every screen, template and component in this project uses AdTRUE UI. Before writing or changing UI:

1. Read `{{AI_DIR}}/llms.txt`, then the pattern for the page type in `{{AI_DIR}}/patterns/` and the component files it lists in `{{AI_DIR}}/components/`.
2. Use only classes from `{{AI_DIR}}/components.json` and tokens from `{{AI_DIR}}/tokens.md`. React / Next.js: use `@adtrue/react` components.
3. A view no pattern or component covers: read `{{AI_DIR}}/foundations/principles.md` and the closest file in `{{AI_DIR}}/ui-patterns/` or `{{AI_DIR}}/scenarios/`, then compose only existing classes.
4. Run `{{CLI}} check <changed files>` and fix every finding by its rule ID (`{{AI_DIR}}/rules.md`) until it reports 0 errors and addresses layout warnings (`AT-TOPBAR-01`, `AT-ACTIONS-01`, `AT-DATE-01`). Never silence a rule.

The ten rules broken most often:

{{TOP_RULES}}

Done means `adtrue-ui check` reports 0 errors on every file you touched.

### Upgrading AdTRUE UI

When asked to check for or install a new AdTRUE UI version, run these at the project root:

1. `{{CLI}} outdated`: prints the installed and the latest version and the release notes in between (exit 1 = a newer release exists). AdTRUE UI is not on the npm registry: never use `npm outdated` / `npm view` or install `@adtrue/*` or `adtrue-ui` from npm.
2. `{{CLI}} upgrade` (`--to <version>` for a given release): moves every `@adtrue/*` package to one version and installs it, or unzips the new dist folder and repoints the templates.
3. Do the next steps it prints: run `init` from the new version (refreshes this block), then `check <source folders> --migrate`; apply every breaking change in the release notes and fix findings until 0 errors.
