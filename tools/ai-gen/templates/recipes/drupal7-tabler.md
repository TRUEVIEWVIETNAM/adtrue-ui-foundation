# Recipe: Drupal 7 next to Tabler

## Install

Copy the dist folder of the release zip into the theme, e.g. `sites/all/themes/<theme>/adtrue-ui/` (it holds `adtrue-reset.css`, `adtrue.css`, `adtrue.js`, fonts and the icon sprite). Nothing is loaded from a CDN.

## Load

In `<theme>.info`, after Tabler so AdTRUE wins where both apply. Loading Tabler next to AdTRUE UI is allowed only while pages move (AT-FONT-01); remove it when the last page is converted:

```text
stylesheets[all][] = adtrue-ui/adtrue.min.css
scripts[] = adtrue-ui/adtrue.js
```

`adtrue.js` initialises the page on load. For markup Drupal inserts later (AJAX), attach a behavior; see [migrate-from-tabler-bootstrap.md](./migrate-from-tabler-bootstrap.md) for the full `Drupal.behaviors` file.

## Page shell

Converted pages use the app shell in `page.tpl.php`. Full samples: [recipes/drupal7/page.tpl.php](./drupal7/page.tpl.php) with the helpers in [recipes/drupal7/template.php](./drupal7/template.php) (`$adtrue_menu` and `$adtrue_sprite` come from their preprocess functions).

```php
<div class="at-shell" data-at-shell>
  <div class="at-shell__sidebar">
    <aside class="at-sidebar" id="at-nav" aria-label="Điều hướng chính">
      <nav class="at-sidebar__nav" aria-label="Menu">
        <?php foreach ($adtrue_menu as $item): ?>
          <a class="at-sidebar__item" href="<?php print $item['href']; ?>"<?php print $item['current'] ? ' aria-current="page"' : ''; ?>><span class="at-sidebar__label"><?php print $item['title']; ?></span></a>
        <?php endforeach; ?>
      </nav>
    </aside>
  </div>
  <div class="at-shell__topbar"><header class="at-topbar"><a class="at-topbar__menu" href="#at-nav" aria-label="Mở menu"></a><span class="at-topbar__title"><?php print $site_name; ?></span></header></div>
  <main class="at-shell__main" id="content"><?php print render($page['content']); ?></main>
</div>
```

The sample `page.tpl.php` also prints `$breadcrumb` (as `at-breadcrumb`), `$tabs` (link tabs, `at-tabs`), `$action_links` (in the page-header actions), `$title_prefix` / `$title_suffix`, and the regions `header`, `highlighted`, `help`, `content`, `sidebar_first`, `sidebar_second` and `footer`; the breadcrumb, tab and action markup comes from the `ADTRUE_THEME_breadcrumb()` and `ADTRUE_THEME_menu_local_*()` functions in `template.php`. URLs, icon names and the site name are escaped with `check_plain()`.

## Forms

FAPI forms keep their PHP; the theme functions in [recipes/drupal7/template.php](./drupal7/template.php) make FAPI print AdTRUE markup for forms you switch on (`$form['#adtrue_ui'] = TRUE` or the `adtrue_ui_forms` variable), so forms not yet converted keep Tabler markup.

The field wrapper keeps Drupal's own classes next to `at-field` (`form-item form-type-<type> form-item-<name>`, plus `form-wrapper` on radios and checkboxes): `misc/states.js` (`#states`) and autocomplete find fields by them, so a hidden field hides with its label. `check --migrate` does not report them there.

- The form is marked in an `#after_build` callback, after `#process` has created the options of radios and checkboxes, so every option gets AdTRUE markup too.
- Forms not switched on are rendered by the base theme's function when it has one (`$GLOBALS['base_theme_info']`), else by core's `theme_*()`.
- Titles go through `filter_xss_admin()`, like core's labels. Text fields keep `#autocomplete_path`, `#field_prefix` / `#field_suffix` (`at-input__wrap`), the classes in `#attributes` and `#title_display` (`invisible` uses `at-sr-only`). Buttons are always `type="submit"`, like core. Errors on a checkbox, radios or checkboxes show `at-field__error`, linked from every option with `aria-describedby`.

## Behaviors / JavaScript

- Keep jQuery and existing behaviors; `adtrue.js` does not need jQuery.
- After AJAX inserts markup call `AdtrueUI.init(context)`; before Drupal removes markup call `AdtrueUI.destroy(context)` (the `Drupal.behaviors.adtrueUi` sample does both).

## Check

```bash
node vendor/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check sites/all/themes/<theme> --migrate
```

## Pitfalls

- MUST NOT name a GET filter `q` (as in `?q=LED`): Drupal 7 routes on `$_GET['q']`, so with clean URLs the filter replaces the page path. Use `search` (or `keys`) and keep it in every paging link.
- MUST NOT mix Bootstrap and AdTRUE classes on one element; convert a page fully, then move on.
- Wrap a converted page in `.at-root` only when the page body is AdTRUE; Tabler pages keep their own body styles.
