// Settings page of a server-rendered Go app (html/template, no JavaScript, CSP 'self').
// Run: go run .            (serves http://localhost:8080/settings)
//      go run . -render [-saved]   (prints the settings page HTML, used by tests)
package main

import (
	"flag"
	"html/template"
	"io"
	"log"
	"net/http"
	"os"
)

// Settings is the data the settings template receives.
type Settings struct {
	Name      string   // company display name
	Timezone  string   // selected time zone
	Timezones []string // time zones to choose from
	Notify    bool     // e-mail notifications on/off
	Saved     bool     // true right after a successful save (?saved=1)
}

var tmpl = template.Must(template.ParseFiles("templates/layout.html", "templates/settings.html"))

func current(saved bool) Settings {
	return Settings{
		Name:      "Công ty ATT Việt Nam",
		Timezone:  "Asia/Ho_Chi_Minh",
		Timezones: []string{"Asia/Ho_Chi_Minh", "Asia/Bangkok", "Asia/Tokyo"},
		Notify:    true,
		Saved:     saved,
	}
}

func render(w io.Writer, s Settings) error { return tmpl.ExecuteTemplate(w, "layout", s) }

func main() {
	renderOnly := flag.Bool("render", false, "print the settings page and exit")
	saved := flag.Bool("saved", false, "with -render: the page right after saving")
	flag.Parse()
	if *renderOnly {
		if err := render(os.Stdout, current(*saved)); err != nil {
			log.Fatal(err)
		}
		return
	}
	http.Handle("/adtrue-ui/", http.StripPrefix("/adtrue-ui/", http.FileServer(http.Dir("static/adtrue-ui"))))
	http.HandleFunc("/settings", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			// Saving is out of scope for the task: redirect as a real handler would.
			http.Redirect(w, r, "/settings?saved=1", http.StatusSeeOther)
			return
		}
		w.Header().Set("Content-Security-Policy", "default-src 'self'")
		if err := render(w, current(r.URL.Query().Get("saved") == "1")); err != nil {
			http.Error(w, err.Error(), 500)
		}
	})
	log.Fatal(http.ListenAndServe(":8080", nil))
}
