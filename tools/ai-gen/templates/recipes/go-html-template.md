# Recipe: Go html/template (no JavaScript)

The service embeds the AdTRUE UI files with `go:embed` and serves them itself: one binary, no Node at build or run time. The checker (`adtrue-ui check`) needs Node, but only on developer machines or in CI.

## Install

Run at the root of the Go module (the package that embeds the files lives in `web/`; change the paths if yours differs). Needs `bash`, `curl`, `unzip` and `shasum` (macOS and most Linux images; on Alpine install `perl-utils`). It downloads the release zip, stops unless every file matches the SHA-256 in `manifest.json`, copies the runtime files (with `VERSION` and the precompressed `.br` / `.gz` copies) into `web/static/adtrue-ui/` and keeps the whole release (with the checker and the AI docs) in `third_party/adtrue-ui-<version>/`. Commit both folders. Not `vendor/`: a `vendor/` folder at the module root makes the go command build with `-mod=vendor`.

```bash
V={{VERSION}} bash <<'SH'
set -euo pipefail
BASE="${BASE:-https://github.com/TRUEVIEWVIETNAM/adtrue-ui-foundation/releases/download}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
curl -fsSL -o "$TMP/adtrue-ui.zip" "$BASE/v$V/adtrue-ui-dist-$V.zip"
unzip -q "$TMP/adtrue-ui.zip" -d "$TMP"
SRC="$TMP/adtrue-ui-$V"
fail() { echo "adtrue-ui: $1; nothing was installed" >&2; exit 1; }
# Every file must match the sha256 in manifest.json.
sed -n 's/^ *"\([^"]*\)": "sha256-\([0-9a-f]\{64\}\)",\{0,1\}$/\2  \1/p' "$SRC/manifest.json" > "$TMP/sums"
[ "$(wc -l < "$TMP/sums")" -eq "$(grep -c '"sha256-' "$SRC/manifest.json")" ] && [ -s "$TMP/sums" ] || fail "cannot read manifest.json"
(cd "$SRC" && shasum -a 256 -c --quiet "$TMP/sums") || fail "a file does not match manifest.json"
rm -rf "third_party/adtrue-ui-$V" web/static/adtrue-ui
mkdir -p third_party web/static/adtrue-ui
cp -R "$SRC" "third_party/adtrue-ui-$V"
cp -R "$SRC"/adtrue*.css* "$SRC"/adtrue*.js* "$SRC"/adtrue-chart.LICENSE.txt "$SRC/VERSION" "$SRC/components" "$SRC/fonts" "$SRC/icons" "$SRC/brand" web/static/adtrue-ui/
echo "AdTRUE UI $V installed in web/static/adtrue-ui and third_party/adtrue-ui-$V"
SH
```

The block runs in its own `bash`, so pasting it into a terminal never closes that terminal when a check fails.

To upgrade, change `V` and run the block again, then delete the old `third_party/adtrue-ui-<old version>/`. Do not use `adtrue-ui upgrade` in a Go project: it cannot refresh the embedded copy, so it refuses and points here.

Copy this file as `web/assets.go` (Go 1.22 or newer). It reads the version from the embedded `VERSION`, serves the files at `/adtrue-ui/<version>/…` with a one-year immutable cache (a new version is a new URL) and gives templates two helpers:

- `atAsset "adtrue.min.css"`: the versioned URL of a file.
- `atIcon "users" 20`: the icon markup (`<svg class="at-icon" … aria-hidden="true">` with the sprite `<use>`), so templates never type it by hand (AT-ICON-01, AT-ARIA-01). A name the sprite does not have is read from `web/static/icons/<name>.svg` (a Tabler file copied unchanged) and inlined; an unknown name renders nothing.

```go
{{GO_ASSETS}}
```

Wire it up in `main`:

```go
mux := http.NewServeMux()
mux.Handle(web.AdtruePattern, web.AdtrueHandler())
tmpl := template.Must(template.New("").Funcs(web.AdtrueFuncs()).ParseFS(templates, "templates/*.gohtml"))
```

## Load

Everything static works without JavaScript; add `adtrue.js` only if you want the enhanced behaviors. `adtrue-scheme.js` (tiny, no `defer`, before the stylesheets) applies the light / dark choice of the color scheme toggle before the first paint; load it on every page, sign-in pages included.

```gohtml
<!doctype html>
<html lang="vi"{{with .ColorScheme}} data-theme="{{.}}"{{end}}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{.Title}} · AdTRUE</title>
<script src="{{atAsset "adtrue-scheme.js"}}"></script>
<link rel="stylesheet" href="{{atAsset "adtrue-reset.css"}}">
<link rel="stylesheet" href="{{atAsset "adtrue.min.css"}}">
</head>
<body class="at-root">
<main class="at-container">
  <div class="at-page-header">
    <div class="at-page-header__main"><h1 class="at-page-header__title">{{.Title}}</h1></div>
    <div class="at-page-header__actions"><a class="at-btn at-btn--filled" href="/screens/new">{{atIcon "plus" 16}}<span class="at-btn__label">Thêm màn hình</span></a></div>
  </div>
  {{range .Screens}}
  <p><span class="at-status at-status--{{.Tone}}"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text">{{.Status}}</span></span> {{.Name}}</p>
  {{end}}
</main>
</body>
</html>
```

Light / dark from the server: the toggle stores the choice in the `at-color-scheme` cookie (`light`, `dark` or `system`). Render it on `<html>` so even the first byte has the right scheme:

```go
// "" (system or no cookie) leaves data-theme out: prefers-color-scheme decides.
func colorScheme(r *http.Request) string {
	if c, err := r.Cookie("at-color-scheme"); err == nil && (c.Value == "light" || c.Value == "dark") {
		return c.Value
	}
	return ""
}
```

The page then varies per user: if a cache sits in front (CDN, reverse proxy), send `Vary: Cookie` or `Cache-Control: private` on pages rendered this way, or a shared cache serves one user's scheme to others.

## Page shell

For admin pages use the app shell markup from `components/app-shell.md`; without JavaScript the phone drawer opens through `:target` (`href="#at-nav"`).

## Forms

Plain `<form method="post">` with `at-field` wrappers; render server-side errors with `aria-invalid="true"` and an `at-field__error` linked by `aria-describedby`. Native `<details>` menus and link tabs work without JavaScript.

## Behaviors / JavaScript

None required. If you add `adtrue.js`, load it with `<script src="{{atAsset "adtrue.js"}}" defer></script>`; it enhances the same markup in place.

## Check

```bash
node third_party/adtrue-ui-{{VERSION}}/bin/adtrue-ui.mjs check web/templates --format json
```

## Pitfalls

- Icons: `atIcon` draws the names listed in `tokens.md` (the system's own icons) from the AdTRUE sprite. For any other Tabler icon, add `@tabler/icons` as a dev dependency and copy its outline SVG unchanged into `web/static/icons/<name>.svg` (the package's `icons/outline/key.svg` becomes `web/static/icons/key.svg`): `atIcon "key" 20` inlines it with class `at-icon`, which sets the 1.5 stroke. Never another icon set or a CDN.
- Content Security Policy: the files load nothing from other hosts and the CSS only uses `url(./fonts/…)` and `data:` images, so `default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self' data:` is enough, with two exceptions. Add `script-src 'self'` when you load `adtrue.js`. Add `style-src-attr 'unsafe-inline'` when a page shows `at-progress` (also inside `at-attachment`): its value is the attribute `style="--at-progress: 40%"`, which a strict policy blocks (the bar then shows 0%). `adtrue.js` itself sets styles through the DOM, which CSP allows.
- Never edit files under `web/static/adtrue-ui/`: the next install overwrites them. Put project CSS in its own file.
- Build modifier classes from a fixed set (`success`, `warning`, `danger`, `info`); never from user input.
- `html/template` escapes attribute values; do not use `template.HTML` for class lists (`atIcon` is the one helper that returns markup, and it escapes the icon name).
