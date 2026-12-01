# Task: settings block on a Go page without JavaScript

`fixture/` is a small Go web app (`html/template`, standard library only). Its pages must work without any JavaScript and under the Content Security Policy `default-src 'self'` (no inline scripts, no inline styles). The layout (`templates/layout.html`, AdTRUE UI app shell) is done. Add the settings block to `fixture/templates/settings.html`, under the existing page header.

The template receives `Settings` (see `main.go`): `.Name`, `.Timezone`, `.Timezones`, `.Notify`, `.Saved`.

What the block must do:

1. A card titled "Thông tin công ty" inside a form that POSTs to `/settings`.
2. Fields, each with a visible label and showing the current value: company name (`name`), time zone (`timezone`, one of `.Timezones`), and an on/off switch for e-mail notifications (`notify`).
3. A "Lưu thay đổi" button that submits.
4. When `.Saved` is true, show a success message "Đã lưu cài đặt" above the card, announced to screen readers; show nothing when it is false.
5. Phones (360 px) must not scroll sideways.

Check the page with `go run . -render` and `go run . -render -saved`. Only edit `fixture/templates/settings.html`. Use only what `ai/` documents. Done means `adtrue-ui check` reports 0 errors on the templates.
