## Intent

AdTRUE screens are opened on office monitors, on laptops in meetings, and on phones by field staff checking a screen at a mall. The same page must work at every width without a separate mobile version. This page fixes the official breakpoints and the few ways components change across them, so a new screen changes at the same widths as the rest of the product.

## Anatomy

The breakpoint tokens are the official set:

| Token | Value | Device range |
|---|---|---|
| `--at-breakpoint-sm` | 600px | Phone below 600px |
| `--at-breakpoint-md` | 768px | Tablet from 600px; the sidebar becomes a drawer below 768px |
| `--at-breakpoint-lg` | 1024px | Desktop from 1024px |
| `--at-breakpoint-xl` | 1280px | Wide desktop |
| `--at-breakpoint-2xl` | 1440px | Maximum content width (`at-container`) |

Phone is below `sm` (600), tablet is `sm`–`lg` (600 to 1023), desktop is from `lg` (1024). Design and test at 360px (the narrowest phone we support), 768px, 1024px and 1440px.

What the foundation already does across these widths:

- **App shell:** below 768px the sidebar is a drawer opened from the topbar menu button (it works without JavaScript through `:target`); from 768px it is a navy icon rail; on large screens it is the full 240px sidebar.
- **Bottom nav:** `at-bottom-nav` with `at-shell--bottom-nav` shows a tab bar of at most five items below 768px instead of the drawer, for apps people use mostly on phones. When to choose which is explained in [Navigation](/ui-patterns/navigation/).
- **Tables:** below 768px every row becomes a card and each cell shows its column name from `data-label`. `adtrue-ui check` reports a cell without one (AT-ARIA-01). Small tables that fit can opt out with `at-table--no-stack`.
- **Grid:** `at-grid` is one column on phones, two from 768px, and its full column count from 1024px.
- **Touch:** on touch screens (`pointer: coarse`) sidebar items, tabs, pagination, radios and similar controls grow to 44px (`--at-size-control-touch`).

## Rules

- **Change layout only at the token breakpoints: 600, 768, 1024, 1280 and 1440.** When every screen changes at the same widths, the whole product reflows together instead of breaking at random sizes.
- **Give every table cell a `data-label` equal to its column header.** On phones the table becomes labelled cards, and without labels the cards are a list of unexplained values.
- **Never let the page scroll horizontally at 360px.** Content off to the side is content people never see; only a table or chart inside its own scroll area may scroll, never the page.
- **Make touch targets at least 44px under `pointer: coarse`.** Fingers are less precise than a mouse, and a 28px icon next to another one causes wrong taps.
- **Use the drawer or the bottom nav, not a custom mobile menu.** Both are already accessible and work without JavaScript; a third pattern means people relearn navigation per product.

<!-- example: table-labels -->
<!-- example: table-no-labels -->
<!-- example: grid-collapse -->
<!-- example: fixed-width -->

## Extending

**Media queries cannot read CSS variables.** `@media (min-width: var(--at-breakpoint-md))` does not work, so when you write your own CSS, write the numbers of these breakpoints: `@media (min-width: 768px)` for tablet and up, `@media (max-width: 767px)` for phones, `@media (min-width: 1024px)` for desktop. Keep a comment naming the token (`/* --at-breakpoint-md */`) so the value is easy to find later. Never invent a breakpoint such as 900px or 1100px.

**Tailwind projects** use the generated `--breakpoint-*` values in `tailwind.css` (`sm` 600, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440), so `md:` and `lg:` prefixes already match the tokens. Do not override them with Tailwind's defaults.

**Touch.** For a control you build yourself, add `@media (pointer: coarse)` and set `min-height: var(--at-size-control-touch)`; detect the input, not the screen width, because tablets with keyboards and touch laptops exist.

**Known exception.** The app shell has one existing `min-width: 1200px` query (where the sidebar switches from icon rail to full width). It is outside the token set and stays only for compatibility; do not copy it into new CSS.
