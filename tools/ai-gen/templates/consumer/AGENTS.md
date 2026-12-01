## UI: AdTRUE UI design system

Every screen, template and component in this project uses AdTRUE UI. Before writing or changing UI:

1. Read `{{AI_DIR}}/llms.txt`, then the pattern for the page type in `{{AI_DIR}}/patterns/` and the component files it lists in `{{AI_DIR}}/components/`.
2. Use only classes from `{{AI_DIR}}/components.json` and tokens from `{{AI_DIR}}/tokens.md`. React / Next.js: use `@adtrue/react` components.
3. Run `{{CHECK_CMD}} <changed files>` and fix every finding by its rule ID (`{{AI_DIR}}/rules.md`) until it reports 0 errors. Never silence a rule.

The ten rules broken most often:

{{TOP_RULES}}

Done means `adtrue-ui check` reports 0 errors on every file you touched. After upgrading AdTRUE UI, run `adtrue-ui init` again (it replaces only this block).
