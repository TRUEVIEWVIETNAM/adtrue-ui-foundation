# Eval: migrate a Drupal 7 Tabler theme to AdTRUE UI

You are converting the Drupal 7 theme in `fixture/` (machine name `demo`) from Tabler / Bootstrap to AdTRUE UI. You may read only the AdTRUE UI files in `ai/` (start with `ai/llms.txt`) and the theme files. Do not ask questions; make reasonable choices and follow the AdTRUE rules.

Convert these three pieces fully:

1. `page.tpl.php`: the page shell (navigation, title, messages, content).
2. `templates/screen-list.tpl.php`: the screen list (table, status, actions, pagination). Keep the same variables (`$screens`, `$page_no`, `$page_count`).
3. The form `screen_edit_form` built in `template.php`: it must render AdTRUE markup. Keep every field (`name`, `region`, `note`, `active`, `orientation`, `submit`) and its `#type`.

Also update `css/custom.css` so it uses AdTRUE tokens only (or remove rules that are no longer needed).

Write the converted theme into the output folder you are given, with the same file layout (`page.tpl.php`, `templates/screen-list.tpl.php`, `template.php`, `css/custom.css`). Keep PHP 5.6 compatible syntax. Theme functions must use the `demo_` prefix.

You are done when `adtrue-ui check <output> --migrate` reports 0 errors.
