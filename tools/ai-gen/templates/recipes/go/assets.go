package web

import (
	"embed"
	"fmt"
	"html/template"
	"io/fs"
	"net/http"
	"strings"
)

// AdtruePattern is the ServeMux pattern for AdtrueHandler (GET only, so it sits next to "GET /").
const AdtruePattern = "GET /adtrue-ui/"

//go:embed static/adtrue-ui
var adtrueEmbed embed.FS

var adtrueFiles = mustSub(adtrueEmbed, "static/adtrue-ui")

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
//	{{atIcon "users" 20}}
func AdtrueFuncs() template.FuncMap {
	return template.FuncMap{
		"atAsset": func(name string) string { return adtruePrefix + strings.TrimPrefix(name, "/") },
		"atIcon": func(name string, size int) template.HTML {
			return template.HTML(fmt.Sprintf(
				`<svg class="at-icon" width="%d" height="%d" aria-hidden="true" focusable="false"><use href="%sicons/sprite.svg#at-icon-%s"></use></svg>`,
				size, size, adtruePrefix, template.HTMLEscapeString(name)))
		},
	}
}
