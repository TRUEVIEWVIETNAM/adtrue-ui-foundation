# Task: screen list page with filters and paging (Drupal 7 template)

The Drupal 7 theme in `fixture/` (machine name `demo`) already uses AdTRUE UI for its page shell and forms. Build the content of the screen list page in `fixture/templates/screen-list.tpl.php`. On this page the shell (`page.tpl.php`) prints no page header (`$title` is empty), so your template prints the page's only `<h1>`. The variables it receives are described at the top of that file.

What the page must do:

1. A page header with the title "Màn hình", a one-line count of the screens on this page, and one action "Thêm màn hình" linking to `/screens/add`.
2. A filter row that works without JavaScript: a search box (`search`) and a status choice (`status`: all / online / offline) in a GET form that submits to `/screens`, with a submit button. Show the current filter values.
3. A table of the screens: name (linking to `/screens/<id>`), location, status, last updated, and an edit action per row (`/screens/<id>/edit`). Status is shown as a colored dot with text, never as a filled block.
4. Paging under the table: previous / next and page numbers; the current page is marked for screen readers; every paging link keeps the current filters (`search` and `status`) in its URL. On the first page there is no working "previous" link, on the last page no working "next" link.
5. When there are no screens, show an empty state ("Không tìm thấy màn hình", with a hint to change the filters) instead of the table and the paging.
6. Phones (360 px wide) must not scroll sideways.

Only edit `fixture/templates/screen-list.tpl.php` (you may add CSS to `fixture/css/custom.css` if you really need it). Use only what `ai/` documents. Done means `adtrue-ui check` reports 0 errors on your files.
