# Recipe: migrate from Tabler / Bootstrap 5 / AdminLTE

Move an app that runs Tabler, Bootstrap 5 or AdminLTE (such as AdTRUE Cloud on Drupal 7) to AdTRUE UI one page at a time, without breaking the pages that are not converted yet.

## 1. Load AdTRUE UI next to the old theme

- Copy the dist folder into the theme (`sites/all/themes/<theme>/adtrue-ui/`) and add `adtrue-ui/adtrue.min.css` and `adtrue-ui/adtrue.js` after Tabler in the theme `.info` (see [drupal7-tabler.md](./drupal7-tabler.md)).
- Every AdTRUE rule is a single `at-` class, so Tabler pages are not affected; a test loads both stylesheets to prove it.
- Put `.at-root` on `<body>` (in `html.tpl.php`) once the pages using that template are AdTRUE; while a page is mixed, put it on the converted region instead (for example the `.at-shell`). It sets the font, text color, background and link color for that region.
- Your theme may keep its own classes for page-specific layout under its own prefix (for example `cloud-`; not `at-`, and not a class name of the old theme). Style them with tokens only (`var(--at-*)`) and never restyle `at-` classes. `check --migrate` reports only the old theme's real class names, so new `adtrue-*` classes are not flagged, but a project prefix keeps old and new apart (AT-MIGRATE-01).
- Tabler stays loaded while pages move, which AT-FONT-01 allows only for this window: `check` keeps reporting the Tabler tag until the last page is converted and the theme stops loading it.

## 2. Convert each page in this fixed order

Before renaming anything on a page, delete what no longer runs: branches only the old theme takes (`if (!adtrue_ui_enabled())`), form builders and callbacks no route reaches, and stylesheets of libraries nothing loads. Renaming classes in dead code makes the checker count clean but changes nothing a user sees. `check --migrate --format json` gives each finding's `scope` (the function it is in) to find them; code both themes still run goes between `adtrue-ui: legacy-start` / `legacy-end` (section 4).

1. The page shell: replace the Tabler layout in `page.tpl.php` with the AdTRUE app shell ([drupal7/page.tpl.php](./drupal7/page.tpl.php)) and its `template.php` helpers (menu items with `aria-current`, status messages as `at-alert`, `$adtrue_sprite` in every template). Menu links whose icons are Font Awesome names (`data-fa`) are mapped to sprite icons by `ADTRUE_THEME_at_menu_icon()`; prefer setting `data-icon` on the links. For a nested menu, `variable_set('adtrue_ui_menu', '<menu name>')` builds the sidebar from the whole tree (`menu_tree_all_data()`, so it keeps its shape on every page): a top-level link with children is a section heading (`at-sidebar__section`), a second-level link with children a collapsible group (`at-sidebar__group`, open on the current page) of subitems; the current link is the one whose path matches and whose query is part of the current query (`media?type=video` stays current with `&page=2`), else the nearest parent path (`media/123` marks `media`); a module adds counts with `hook_adtrue_ui_menu_count($link)` returning an int.
2. The tables and lists: Tabler `table` / `card` blocks become `at-table` in `at-table-wrap` (every `<td>` gets `data-label`) or `at-list`; status badges become `at-status` dots. A Tabler card holding a table becomes `at-card at-card--flush` with the `at-table-wrap` directly inside (no `at-card__body`). `theme('table', …)` and `theme('pager', …)` render `at-table` (`th scope`, `data-label` from the headers, `at-table__sort` links with `aria-sort`) and `at-pagination` (the query string kept) when the call passes `'adtrue_ui' => TRUE`, or for the whole site with `variable_set('adtrue_ui_tables', TRUE)`. Table cells are printed as given, as core does: escape them where the rows are built. Rows of a tabledrag table get the `at-drag-handle` look from `adtrue_ui.js`.
3. The forms: switch the form on for AdTRUE markup instead of editing FAPI arrays. Copy the theme functions from [drupal7/template.php](./drupal7/template.php), then opt the form in with `$form['#adtrue_ui'] = TRUE` or by adding its `form_id` to `variable_set('adtrue_ui_forms', …)`. Forms not switched on keep their Tabler markup. In a switched-on form, `password` becomes `at-password-input`, `file` an `at-upload` drop zone (the input keeps core's `files[<key>]` name), `#type 'actions'` an `at-form-actions` row, other containers an `at-stack`, and a `#collapsible` fieldset an `at-accordion` item (open unless `#collapsed`, or when a field inside has an error). Fieldsets and containers keep their id, own classes and core's `form-wrapper`, so `#states` still shows and hides them.
4. The dialogs and menus: Bootstrap modals become `<dialog class="at-dialog">` (or `at-confirm` for destructive confirmations), dropdowns become `<details class="at-menu">`.
5. The assistant bubble, if the old theme has its own: replace it with `at-chat__launcher` and delete its position rules and the page padding that kept content clear of it; main, toasts and back-to-top already leave room.

## 3. JavaScript

- Keep jQuery and the existing behaviors. Add [drupal7/adtrue_ui.js](./drupal7/adtrue_ui.js): its `Drupal.behaviors.adtrueUi` calls `AdtrueUI.init(context)` after every AJAX insert and `AdtrueUI.destroy(context)` before Drupal removes markup; `Drupal.behaviors.adtrueTabledrag` turns core's `a.tabledrag-handle` into an `at-drag-handle` (grip icon, `aria-label` with the row's name, `data-dragging` on the row while it moves), using the sprite URL `ADTRUE_THEME_preprocess_page()` puts in `Drupal.settings.adtrueUi.sprite`.
- Remove Bootstrap's JavaScript from a page once its last modal and dropdown are converted.

## 4. Check each page

Run the checker in migrate mode on the theme and module templates. It lists every legacy class, CSS variable and icon with its replacement, and counts converted files:

```bash
node vendor/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check sites/all/themes/<theme> sites/all/modules/custom --migrate
```

A page is done when its files are clean (0 errors) in that output.

Drupal's PHP files (`.inc`, `.module`, `.install`, `.theme`) are read like `.php`. Minified files (`*.min.css`, `*.min.js`) and `libraries/` folders (Tabler, other vendored code) are skipped. Stylesheets and scripts whose first 1 KB holds a license header (`/*!`, `@license`, `@preserve`) are vendor libraries and are skipped too, and so are copies of common libraries found by file name without that header (`select2.js`, `daterangepicker.css`, `video-js-7.10.2.css`, `jquery.mCustomScrollbar.css`…; `.min` and a version are ignored, `select2-custom.css` is still checked); the run ends with "skipped N vendor file(s) (license header or library name)". Skip more with `--ignore <glob>` (repeatable) or a `.adtrue-uiignore` file in the folder you run from, one glob per line, `#` for comments. A file you name on the command line is always checked.

```text
# .adtrue-uiignore
sites/all/modules/custom/*/assets/vendor/
sites/all/modules/custom/playlist_management/assets/lib/

[legacy]
# Files kept only for the old theme (Drupal's fallback theme) while pages move.
sites/all/modules/custom/upload_content/css/content_form.css
sites/all/modules/custom/upload_content/templates/upload-*.tpl.php
sites/all/themes/adminlte/

[foreign]
# Built on another design system on purpose (an embedded partner UI).
sites/all/modules/custom/adtrue_miniapp/css/ui.css
```

Files only the old theme loads cannot use `--at-*` tokens. Mark them under `[legacy]`, or put the comment `adtrue-ui: legacy-theme` in their first 20 lines: `--migrate` counts them apart ("legacy theme: N files, M findings", not errors, not in the clean ratio) and `check` skips them. Remove the mark when the old theme goes (section 5). A folder pattern (`sites/all/themes/adminlte/`) covers every file below it.

Code that serves both themes keeps the old branch inside one file: put it between two comments, `// adtrue-ui: legacy-start` and `// adtrue-ui: legacy-end` (any comment form). `--migrate` counts what is inside apart ("legacy theme: N files, B blocks, M findings") and the file can be clean. A start without an end, or an end without a start, is reported (AT-IGNORE-01). Delete these branches in step 5.

Files under `[foreign]` follow another design system on purpose (approved by the product owner): `check` skips them and `--migrate` prints "foreign design system: N files, M findings (not counted)".

Delete before you rename: most leftover findings sit in branches only the old theme runs and in functions no route calls any more. Remove those first, then change the classes of the code that still runs. The JSON output (`--format json`) gives each finding a `scope`, the function it sits in, and the text output ends with the files holding most findings; a file with 100 or more is often a library nobody loads.

Code that has a reason to keep a legacy name (it removes old classes, for example `array_diff($own, array('btn', 'btn-primary'))`) takes a comment on the line before it: `// adtrue-ui-ignore-next-line AT-MIGRATE-01`. Any comment form works (`//`, `/* */`, `<!-- -->`, `{# #}`, `<?php // ?>`); without a rule ID every rule is skipped on that one line. A rule ID the checker does not have is reported (AT-IGNORE-01).

It reads: `class="…"` attributes (also around inline PHP and escaped in PHP strings, `"<div class=\"card\">"`), FAPI and preprocess arrays (`'class' => array(…)`, `['class'][] = '…'`, `$variables['classes_array'][] = '…'`), jQuery `addClass` / `removeClass` / `toggleClass` / `hasClass` and `classList` calls, selectors in CSS files and in `<style>` blocks of templates, `var(--adtrue-…)`, HTML strings and class calls in `.js` files, and names built from a variable in a legacy family (`bg-<?php print $tone; ?>`, `'btn-' . $variant`, also `text-`, `badge-`, `alert-`). AT-MIGRATE-03 (a warning) adds what it cannot read as classes for sure: lists of strings passed to a helper (`link_html($url, $title, array('btn', 'btn-primary'))`), a legacy family completed by concatenation (`'col-md-' . $width`) and a class attribute built only from variables or calls (`class="' . $class . '"`); write those as static AdTRUE class strings so the check can read them. Warnings do not count against the clean ratio. Material icon fonts (`<span class="material-symbols-outlined">edit</span>`, also `material-icons*`) are reported at the class with the Tabler name of the icon (`pencil`); Font Awesome 4 names map the same way (`recipes/migrate-map.json`).

### What --migrate does not catch

Check these by hand on each page:

- SCSS parent selectors: `.btn { &-primary { … } }` builds `btn-primary`, but only `.btn` is reported.
- Class names put together in other ways (`implode()`, `sprintf()`, a variable holding the whole name) and jQuery selectors (`$('.btn-primary')`).
- HTML that scripts build without a `class="…"` attribute or a class call (`$('<div>').attr('class', name)`, `el.className = …`). `--migrate` reads `class="…"` in jQuery HTML strings and `addClass` / `classList` calls in `.js` files; search the rest by hand (`grep -rn "className\|attr('class'" js/`).
- Generic names such as `active`, `row`, `container` or `title` are reported because Bootstrap uses them, but they may be your theme's own class. If it is your own class styled with tokens, rename it (no `at-` prefix) so the report stays clean; state comes from attributes (`aria-current`, `aria-selected`) in AdTRUE.

## 5. Remove Tabler

When `check --migrate` reports 0 errors for every template, the old theme can go. Do it in one change, then check every page once more:

1. Delete Tabler (CSS, JS, fonts) and Bootstrap's JavaScript from the theme `.info` and from any `drupal_add_css()` / `drupal_add_js()` call. `check` stops reporting AT-FONT-01 once no stylesheet of the old theme is loaded.
2. Load `adtrue-reset.css` before `adtrue.min.css`: while Tabler was loaded its reboot did this job, now the AdTRUE reset (in `@layer at.reset`) does. Load `adtrue-scheme.js` in `<head>`, without `defer`, so a stored light / dark choice applies before the first paint:

```text
stylesheets[all][] = adtrue-ui/adtrue-reset.css
stylesheets[all][] = adtrue-ui/adtrue.min.css
scripts[] = adtrue-ui/adtrue.js
```

```php
drupal_add_js(path_to_theme() . '/adtrue-ui/adtrue-scheme.js', array('scope' => 'header', 'weight' => -100, 'group' => JS_LIBRARY));
```

3. Move `.at-root` from the shell to `<body>` in `html.tpl.php`, so sign-in and error pages also use the AdTRUE font and colors.
4. Delete the files marked `adtrue-ui: legacy-theme` or listed under `[legacy]` in `.adtrue-uiignore` (or convert them), then remove the `[legacy]` section. Remove the bridge CSS your theme kept for mixed pages (overrides of Tabler variables, `.page-wrapper` fixes) and any `color-scheme` / `data-bs-theme` handling: AdTRUE sets `color-scheme` from `prefers-color-scheme` or `data-theme` on `<html>` (see the color-scheme component).
5. Check each page at 360px, in dark mode and with the keyboard (the checklist below), and run `adtrue-ui check` without `--migrate` on the whole theme: it must report 0 errors.

## Checklist after each page

- [ ] `adtrue-ui check --migrate` reports 0 errors for the page's templates and its form's module file.
- [ ] No class from the table below remains (Tabler, Bootstrap, AdminLTE, Font Awesome, old `adtrue-*` theme classes, `--adtrue-*` variables).
- [ ] Forms on the page are switched on (`#adtrue_ui` or `adtrue_ui_forms`); errors show `at-field__error` linked with `aria-describedby`.
- [ ] Icons are `<svg class="at-icon">` from the sprite; no `fa fa-*`.
- [ ] The page works at 360px (sidebar becomes a drawer, tables become cards) and in dark mode.
- [ ] Keyboard: Tab reaches every control with a visible focus ring; menus and dialogs close with Esc.

## Class map

Generated from `migrate-map.json` (the same data `--migrate` uses). `to` empty means no 1:1 class: follow the note.

{{MAP_TABLE}}

Prefix rules for names not listed: {{MAP_PREFIXES}}
