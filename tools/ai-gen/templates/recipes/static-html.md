# Recipe: static HTML

## Install

Copy the dist folder next to your pages as `adtrue-ui/`.

## Load

```html
<link rel="stylesheet" href="adtrue-ui/adtrue-reset.css">
<link rel="stylesheet" href="adtrue-ui/adtrue.css">
<script src="adtrue-ui/adtrue.js" defer></script>
```

## Page shell

Start from a screen in `examples/html/` (they load `../adtrue-ui/`; adjust the prefix to where the dist is).

```html
<main class="at-container">
  <div class="at-page-header">
    <div class="at-page-header__main"><h1 class="at-page-header__title">Màn hình</h1></div>
  </div>
</main>
```

## Forms

Markup from `components/form-field.md`; one `at-field` per control, label `for` the control id.

## Behaviors / JavaScript

`adtrue.js` initialises on DOMContentLoaded. Put `data-at-manual` on `<html>` to call `AdtrueUI.init()` yourself.

## Check

```bash
node vendor/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check . --format json
```

## Pitfalls

- Icons: `#at-icon-<name>` only exists for the names listed in `tokens.md` (the system's own icons). For any other icon, add `@tabler/icons` as a dev dependency, build a project sprite from the outline SVGs you need: each as `<symbol id="app-icon-<name>" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">` (the raw files are stroke 2 with no id), and keep the class `at-icon`; never a CDN.
- MUST NOT load fonts, icons or CSS from a CDN; everything comes from the dist folder.
