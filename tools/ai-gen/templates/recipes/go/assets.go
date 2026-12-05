package web

import (
	"bytes"
	"embed"
	"fmt"
	"html/template"
	"io/fs"
	"mime"
	"net/http"
	"path"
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
//
// The release ships .br and .gz copies of the CSS, JS and sprite (Go's file server does not compress): a browser that
// accepts them gets the compressed copy (adtrue.min.css: about 167 KB plain, 21 KB gzip, less with br).
func AdtrueHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		name, ok := strings.CutPrefix(r.URL.Path, adtruePrefix)
		if !ok || !fs.ValidPath(name) || strings.HasSuffix(name, ".gz") || strings.HasSuffix(name, ".br") {
			http.NotFound(w, r)
			return
		}
		info, err := fs.Stat(adtrueFiles, name)
		if err != nil || info.IsDir() {
			http.NotFound(w, r)
			return
		}
		h := w.Header()
		h.Set("Cache-Control", "public, max-age=31536000, immutable")
		h.Add("Vary", "Accept-Encoding")
		file := name
		for _, enc := range [][2]string{{"br", ".br"}, {"gzip", ".gz"}} {
			if accepts(r.Header.Get("Accept-Encoding"), enc[0]) {
				if _, err := fs.Stat(adtrueFiles, name+enc[1]); err == nil {
					file = name + enc[1]
					h.Set("Content-Encoding", enc[0])
					break
				}
			}
		}
		if ct := mime.TypeByExtension(path.Ext(name)); ct != "" {
			h.Set("Content-Type", ct)
		}
		b, err := fs.ReadFile(adtrueFiles, file)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		http.ServeContent(w, r, name, info.ModTime(), bytes.NewReader(b))
	})
}

// accepts reports whether an Accept-Encoding header allows the coding (a ";q=0" entry refuses it).
func accepts(header, coding string) bool {
	for _, part := range strings.Split(header, ",") {
		token, params, _ := strings.Cut(strings.TrimSpace(part), ";")
		if strings.EqualFold(strings.TrimSpace(token), coding) {
			q := strings.ReplaceAll(strings.TrimSpace(params), " ", "")
			return q != "q=0" && q != "q=0.0" && q != "q=0.00" && q != "q=0.000"
		}
	}
	return false
}

// AdtrueFuncs adds atAsset and atIcon to templates: tmpl.Funcs(web.AdtrueFuncs()).
//
//	<link rel="stylesheet" href="{{atAsset "adtrue.min.css"}}">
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
