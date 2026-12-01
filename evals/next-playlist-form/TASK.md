# Task: "new playlist" form (Next.js App Router)

`fixture/` is a Next.js 15 App Router app that already has its layout (`app/layout.tsx`, AdTRUE UI app shell) and depends on `@adtrue/react` and `@adtrue/icons`. Build the page `fixture/app/playlists/new/page.tsx`.

What the page must do:

1. Page header "Tạo playlist" with a one-line description.
2. A form that creates a playlist with a plain POST to `/playlists` (it must work before any JavaScript runs):
   - name (required),
   - description (several lines),
   - the screens to play on: Vincom Bà Triệu · LED 01, Royal City · LCD 04, Times City · LED 02 (several can be chosen),
   - start date.
3. One "Lưu playlist" button that submits, and a "Huỷ" link back to `/playlists`.
4. When the URL has `?error=name` (Next.js passes `searchParams` as a Promise), show the error "Tên playlist là bắt buộc." on the name field so screen readers announce it with the field.
5. Group the fields in cards as the form pattern says. Phones (360 px) must not scroll sideways.

Only edit files under `fixture/app/`. Use `@adtrue/react` components and only what `ai/` documents. Done means `adtrue-ui check` reports 0 errors on your files.
