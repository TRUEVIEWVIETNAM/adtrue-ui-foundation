## Intent

AdTRUE UI is the single interface standard for AdTRUE products: DOOH screen management, campaigns, playlists, media and reports. The foundation ships components and screens, but every product meets screens it does not cover. These principles are the reasoning behind every component; when a screen is missing, apply them and the result still looks and behaves like AdTRUE.

**Identity.** The AdTRUE UI identity, font Inter and primary `#5b3cc4`, replaces the AdTRUE Platform palette of 10/2026 (`adtrue_ssp`: font Montserrat, brand purple `#6941d9`). The PO approved it on 30/11/2026 and the Platform team agreed. Montserrat stays only inside the logo image; all interface text uses Inter. The 3px six-colour logo gradient strip at the top of the sidebar is removed in every product: there are no gradients except the logo (rule AT-COLOR-04). Products still on the Platform palette (Platform, ATT MCP Hub) move to the `--at-*` tokens; the colour mapping is in `ai/rules.md`.

**Look.** The look combines the spacing scale of [Mantine UI](https://mantine.dev) with Enterprise craft inspired by Stripe Sail and Shopify Polaris: soft corners, calm spacing, tinted variants with crisp borders, and a cool-slate contact shadow (`--at-shadow-xs`) that separates surfaces without visual clutter. Build with AdTRUE classes, tokens and Tabler icons, never with external component libraries or their class names.

The next pages apply these principles: [Layout](/foundations/layout/), [Responsive](/foundations/responsive/), [Content](/foundations/content/), then the [UI patterns](/ui-patterns/).

## Rules

- **Keep surfaces crisp with 1px borders and subtle contact shadows.** Standalone cards, stat strips and tables rest on `--at-shadow-xs` with a 1px border; add `at-card--flat` when nesting cleanly inside another surface, and never stack hand-written shadows or gradients (the only gradient is inside the logo).
- **Use filled colour only for the main action, the selected item and badges or indicators that must stand out.** Colour is a signal; if everything is filled, nothing is, and light tints (`color-<c>-light`) are enough for secondary states.
- **Give each area one main action.** The eye needs one starting point, and people should not read every button before acting.
- **Keep density calm: 36px controls, 14px text, spacing on a 4px grid.** People scan long tables of screens and campaigns all day; one rhythm across products makes every screen feel familiar.
- **Make it work without JavaScript first.** AdTRUE runs on Next.js and on server-rendered stacks (Drupal 7, Go, Laravel); links, forms and `details` keep working while scripts load or fail.
- **Write the interface in Vietnamese and keep component names in English.** Users work in Vietnamese, while developers and AI search the docs and code by the English names ("Date range picker", "Bottom nav").
- **Meet WCAG AA everywhere.** Text needs 4.5:1, focus rings and graphics 3:1, and every control needs a name; DOOH operators include people with low vision and keyboard-only users.

## Do and don't

### Flat surfaces

A card rests on a clean surface with a 1px border and a subtle contact shadow (`--at-shadow-xs`). Use `at-card--flat` to turn off the shadow when flat embedding is needed, or `at-card--shadow` (`--at-shadow-sm`) when a block must lift above its neighbours. Never decorate with gradients or hand-written shadows.

<!-- example: flat-card -->
<!-- example: gradient-strip -->

### Filled colour is a signal

Statuses use the light tint of their colour. Only the badge that needs action right now (a file error) is filled. Colour and variant are two axes: on a button a colour modifier always comes with a variant (`at-btn--filled at-btn--danger`, rule AT-VARIANT-01); a badge is light by default, so `at-badge--success` alone is the light tint (badges have no light modifier).

<!-- example: status-light -->
<!-- example: status-all-filled -->
<!-- example: color-no-variant -->

### One main action per area

One filled button per form, card or page header; the others are default, light or subtle. A secondary action such as Cancel stays gray, not red.

<!-- example: one-action -->
<!-- example: two-main-actions -->

#### Icon-only toolbars

Navigation and related actions are default buttons with a border, joined in an `at-btn-group` (`at-btn--sm` next to a counter); the ⋮ overflow menu is a transparent `at-icon-btn` on its own at the end. Do not line up three transparent icon buttons. Moving between records ("2 / 142") uses the record pager of button-group; `at-pagination` is for numbered pages.

<!-- example: icon-toolbar -->
<!-- example: icon-toolbar-flat -->

### Calm density

Controls are 36px high by default (28/32/44/52 exist for special cases), body and table text is 14px, page titles 20–24px, and spacing is a multiple of 4px. Use the size modifiers and tokens, never hand-written sizes.

<!-- example: density-default -->
<!-- example: density-cramped -->

### Without JavaScript first

A filter is a GET form; a menu is a `details` element; tabs are links. JavaScript only improves what already works (`data-at-js-only` marks controls that exist only with scripts).

<!-- example: filter-form -->
<!-- example: filter-js-only -->

### Vietnamese first

Labels, buttons and messages are Vietnamese. Component, page and group names stay English in the docs and in code.

<!-- example: vietnamese-ui -->
<!-- example: english-ui -->

### WCAG AA everywhere

Every icon-only button has an `aria-label` that names the object, every field has a label, and colour pairs come from the tokens, which are checked for AA in light and dark mode.

<!-- example: icon-labelled -->
<!-- example: icon-unlabelled -->

## Extending

When a screen is not covered, work through the principles in order:

1. Compose from existing components and layout classes (`at-stack`, `at-grid`, `at-card`). Read the closest [UI pattern](/ui-patterns/) first.
2. Choose the one main action and make it the only `at-btn--filled` in its area.
3. Use tokens for every value (`--at-color-*`, `--at-space-*`, `--at-radius-*`). If a value you need has no token, use the nearest token, do not invent one.
4. Check the page with the scripts turned off, at 360px wide, with the keyboard, and in dark mode (`data-theme="dark"` on `html`).
5. Run `adtrue-ui check`; a done screen has zero errors.

Do not invent classes with the `at-` prefix, copy Mantine classes, or add gradients, coloured surfaces or shadows to make a screen look special. If the foundation really lacks a piece, write the gap down and ask the AdTRUE UI team rather than building a one-off.
