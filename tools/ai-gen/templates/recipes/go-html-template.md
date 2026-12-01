# Recipe: Go html/template (no JavaScript)

## Install

Copy the dist folder into your static files (e.g. `web/static/adtrue-ui/`) and serve it with `http.FileServer`.

## Load

Everything static works without JavaScript; add `adtrue.js` only if you want the enhanced behaviors.

```gohtml
<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{.Title}} · AdTRUE</title>
<link rel="stylesheet" href="/static/adtrue-ui/adtrue-reset.css">
<link rel="stylesheet" href="/static/adtrue-ui/adtrue.css">
</head>
<body class="at-root">
<main class="at-container">
  <div class="at-page-header">
    <div class="at-page-header__main"><h1 class="at-page-header__title">{{.Title}}</h1></div>
  </div>
  {{range .Screens}}
  <p><span class="at-status at-status--{{.Tone}}"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text">{{.Status}}</span></span> {{.Name}}</p>
  {{end}}
</main>
</body>
</html>
```

## Page shell

For admin pages use the app shell markup from `components/app-shell.md`; without JavaScript the phone drawer opens through `:target` (`href="#at-nav"`).

## Forms

Plain `<form method="post">` with `at-field` wrappers; render server-side errors with `aria-invalid="true"` and an `at-field__error` linked by `aria-describedby`. Native `<details>` menus and link tabs work without JavaScript.

## Behaviors / JavaScript

None required. If you add `adtrue.js`, it enhances the same markup in place.

## Check

```bash
node vendor/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check web/templates --format json
```

## Pitfalls

- Build modifier classes from a fixed set (`success`, `warning`, `danger`, `info`); never from user input.
- `html/template` escapes attribute values; do not use `template.HTML` for class lists.
