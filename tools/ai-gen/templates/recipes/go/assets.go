package web

import (
	"embed"
	"fmt"
	"html/template"
	"io/fs"
	"net/http"
	"regexp"
	"strings"
)

// AdtruePattern is the ServeMux pattern for AdtrueHandler (GET only, so it sits next to "GET /").
const AdtruePattern = "GET /adtrue-ui/"

// static/adtrue-ui holds the AdTRUE UI files (install script); static/icons holds Tabler SVG files the project
// copies unchanged from @tabler/icons/icons/outline for icons the AdTRUE sprite does not have.
//
//go:embed static
var adtrueEmbed embed.FS

var adtrueFiles = mustSub(adtrueEmbed, "static/adtrue-ui")
var tablerFiles = mustSub(adtrueEmbed, "static/icons")

// spriteIcons: the names the AdTRUE sprite holds (ids at-icon-<name>).
var spriteIcons = func() map[string]bool {
	names := map[string]bool{}
	b, _ := fs.ReadFile(adtrueFiles, "icons/sprite.svg")
	for _, m := range regexp.MustCompile(`id="at-icon-([a-z0-9-]+)"`).FindAllSubmatch(b, -1) {
		names[string(m[1])] = true
	}
	return names
}()

var svgRoot = regexp.MustCompile(`(?s)^\s*<svg[^>]*>`)
var iconName = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

// AdtrueVersion is read from static/adtrue-ui/VERSION, written by the install script.
var AdtrueVersion = mustVersion(adtrueFiles)

var adtruePrefix = "/adtrue-ui/" + AdtrueVersion + "/"

func mustSub(f fs.FS, dir string) fs.FS {
	sub, err := fs.Sub(f, dir)
	if err != nil {
		panic(err)
	}
	return sub
}

func mustVersion(f fs.FS) string {
	b, err := fs.ReadFile(f, "VERSION")
	if err != nil {
		panic("adtrue-ui: static/adtrue-ui/VERSION is missing; run the install script")
	}
	return strings.TrimSpace(string(b))
}

// AdtrueHandler serves the embedded files at /adtrue-ui/<version>/…, cached for a year.
// A new version gets a new URL, so browsers never keep a stale file.
// Register it with mux.Handle(web.AdtruePattern, web.AdtrueHandler()).
func AdtrueHandler() http.Handler {
	files := http.StripPrefix(adtruePrefix, http.FileServerFS(adtrueFiles))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		name, ok := strings.CutPrefix(r.URL.Path, adtruePrefix)
		if info, err := fs.Stat(adtrueFiles, name); !ok || !fs.ValidPath(name) || err != nil || info.IsDir() {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		files.ServeHTTP(w, r)
	})
}

// AdtrueFuncs adds atAsset and atIcon to templates: tmpl.Funcs(web.AdtrueFuncs()).
//
//	<link rel="stylesheet" href="{{atAsset "adtrue.css"}}">
//	{{atIcon "users" 20}}  (sprite)   {{atIcon "key" 20}}  (static/icons/key.svg, from @tabler/icons)
func AdtrueFuncs() template.FuncMap {
	return template.FuncMap{
		"atAsset": func(name string) string { return adtruePrefix + strings.TrimPrefix(name, "/") },
		// A sprite name draws from the AdTRUE sprite; any other name inlines static/icons/<name>.svg (a raw Tabler file):
		// its root is replaced, so the class at-icon sets size, colour and the 1.5 stroke. Unknown names render nothing.
		"atIcon": func(name string, size int) template.HTML {
			if spriteIcons[name] {
				return template.HTML(fmt.Sprintf(
					`<svg class="at-icon" width="%d" height="%d" aria-hidden="true" focusable="false"><use href="%sicons/sprite.svg#at-icon-%s"></use></svg>`,
					size, size, adtruePrefix, template.HTMLEscapeString(name)))
			}
			if !iconName.MatchString(name) {
				return ""
			}
			b, err := fs.ReadFile(tablerFiles, name+".svg")
			if err != nil {
				return ""
			}
			root := fmt.Sprintf(`<svg class="at-icon" width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`, size, size)
			return template.HTML(svgRoot.ReplaceAllLiteralString(string(b), root))
		},
	}
}
