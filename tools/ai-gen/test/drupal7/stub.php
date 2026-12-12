<?php
/**
 * Minimal Drupal 7 API so the recipe's template.php and page.tpl.php can render in tests.
 * Default theme_* functions print Drupal-like markup (form-item, form-text…) for forms that do not opt in.
 *
 * The form flow follows core: hook_form_alter, then form_builder (#process expands radios and
 * checkboxes into child elements WITHOUT the parent's custom properties), then the form's
 * #after_build callbacks, then theming.
 */

$GLOBALS['adtrue_stub'] = array('theme' => 'ADTRUE_THEME', 'errors' => array(), 'variables' => array(), 'messages' => array(), 'path' => 'screens', 'query' => array(), 'hooks' => array(), 'menu_tree' => array());
// Active theme machine name, as core sets it.
$GLOBALS['theme'] = 'adtrue_demo';

function check_plain($text) { return htmlspecialchars((string) $text, ENT_QUOTES, 'UTF-8'); }
/** Simplified filter_xss_admin(): drops <script>/<style>, on* attributes and javascript: URLs (enough for the tests). */
function filter_xss_admin($string) {
  $string = preg_replace('#<(script|style)\b[^>]*>.*?</\1\s*>#is', '', (string) $string);
  $string = preg_replace('#</?(script|style)\b[^>]*>#i', '', $string);
  $string = preg_replace('#\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '', $string);
  return preg_replace('#(href|src)\s*=\s*(["\']?)\s*javascript:#i', '$1=$2', $string);
}
/** STUB_T_QUOTE=1: every translation carries a double quote, as a real one may (attributes must escape it). */
function t($string, $args = array()) { return strtr($string, $args) . (getenv('STUB_T_QUOTE') ? ' "q"' : ''); }
function drupal_add_js($data = NULL, $options = NULL) {}
function drupal_is_front_page() { return !empty($GLOBALS['adtrue_stub']['front']); }
function url($path, $options = array()) {
  $base = !empty($options['absolute']) ? 'http://adtrue.test/' : '/';
  $q = !empty($options['query']) ? '?' . http_build_query($options['query'], '', '&') : '';
  return ($path === '<front>' ? $base : $base . ltrim($path, '/')) . $q;
}
function l($text, $path, $options = array()) {
  $text = !empty($options['html']) ? $text : check_plain($text);
  $attributes = isset($options['attributes']) ? $options['attributes'] : array();
  return '<a href="' . check_plain(url($path, $options)) . '"' . drupal_attributes($attributes) . '>' . $text . '</a>';
}
function current_path() { return $GLOBALS['adtrue_stub']['path']; }
function base_path() { return '/'; }
/** Path of the theme or module that owns the template being rendered (a module here, like a module's .tpl.php). */
function path_to_theme() { return 'sites/all/modules/custom/screens'; }
function drupal_get_path($type, $name) { return ($type === 'theme' ? 'sites/all/themes/' : 'sites/all/modules/custom/') . $name; }
function variable_get($name, $default = NULL) {
  return array_key_exists($name, $GLOBALS['adtrue_stub']['variables']) ? $GLOBALS['adtrue_stub']['variables'][$name] : $default;
}
/** Like core: an error set on a parent ('tags') also applies to its children ('tags][a'). */
function form_get_error($element) {
  $parents = array();
  foreach ($element['#parents'] as $parent) {
    $parents[] = $parent;
    $key = implode('][', $parents);
    if (isset($GLOBALS['adtrue_stub']['errors'][$key])) return $GLOBALS['adtrue_stub']['errors'][$key];
  }
  return NULL;
}
function drupal_get_messages($type = NULL) {
  $m = $GLOBALS['adtrue_stub']['messages'];
  $GLOBALS['adtrue_stub']['messages'] = array();
  return $m;
}
function element_children($element, $sort = FALSE) {
  $out = array();
  foreach ($element as $key => $value) {
    if (is_int($key) || $key === '' || $key[0] !== '#') $out[] = $key;
  }
  if ($sort) {
    // Like core: stable sort by #weight.
    $pos = array_flip($out);
    usort($out, function ($a, $b) use ($element, $pos) {
      $wa = isset($element[$a]['#weight']) ? $element[$a]['#weight'] : 0;
      $wb = isset($element[$b]['#weight']) ? $element[$b]['#weight'] : 0;
      return $wa == $wb ? $pos[$a] - $pos[$b] : ($wa < $wb ? -1 : 1);
    });
  }
  return $out;
}
/** Like core: the property always overwrites the attribute. */
function element_set_attributes(&$element, $map) {
  foreach ($map as $property => $attribute) {
    if (is_int($property)) $property = '#' . $attribute;
    if (isset($element[$property])) $element['#attributes'][$attribute] = $element[$property];
  }
}
function drupal_attributes($attributes = array()) {
  $out = '';
  foreach ($attributes as $name => $value) {
    if (is_array($value)) $value = implode(' ', $value);
    $out .= ' ' . $name . '="' . check_plain($value) . '"';
  }
  return $out;
}
function form_select_options($element) {
  $out = '';
  foreach ($element['#options'] as $key => $label) {
    $selected = (string) $key === (string) $element['#value'] ? ' selected="selected"' : '';
    $out .= '<option value="' . check_plain($key) . '"' . $selected . '>' . check_plain($label) . '</option>';
  }
  return $out;
}
function theme($hook, $variables) {
  $f = $GLOBALS['adtrue_stub']['theme'] . '_' . $hook;
  return function_exists($f) ? $f($variables) : call_user_func('theme_' . $hook, $variables);
}
/** drupal_render(): #markup, #theme (render element or variables), children, #prefix / #suffix. */
function render($element) {
  if (!is_array($element)) return (string) $element;
  if (isset($element['#markup'])) {
    $out = $element['#markup'];
  }
  elseif (isset($element['#theme'])) {
    if (in_array($element['#theme'], array('menu_local_task', 'menu_local_action'), TRUE)) {
      $vars = array('element' => $element);
    }
    else {
      $vars = array();
      foreach ($element as $k => $v) if ($k !== '' && $k[0] === '#') $vars[substr($k, 1)] = $v;
    }
    $out = theme($element['#theme'], $vars);
  }
  else {
    $out = '';
    foreach (element_children($element, TRUE) as $k) $out .= render($element[$k]);
  }
  if ($out === '') return '';
  return (isset($element['#prefix']) ? $element['#prefix'] : '') . $out . (isset($element['#suffix']) ? $element['#suffix'] : '');
}
function drupal_render(&$element) { return render($element); }

/* Drupal core defaults (simplified). */
function theme_form_element($variables) {
  $e = $variables['element'];
  $out = '<div class="form-item form-type-' . $e['#type'] . '">';
  if (!empty($e['#title']) && $e['#type'] !== 'checkbox' && $e['#type'] !== 'radio') $out .= '<label for="' . $e['#id'] . '">' . filter_xss_admin($e['#title']) . '</label>';
  $out .= $e['#children'];
  if (!empty($e['#description'])) $out .= '<div class="description">' . $e['#description'] . '</div>';
  return $out . '</div>';
}
function theme_textfield($variables) {
  $e = $variables['element'];
  element_set_attributes($e, array('id', 'name', 'value'));
  return '<input type="text" class="form-text form-control"' . drupal_attributes($e['#attributes']) . '>';
}
function theme_textarea($variables) {
  $e = $variables['element'];
  return '<div class="form-textarea-wrapper"><textarea class="form-textarea form-control" id="' . $e['#id'] . '" name="' . $e['#name'] . '">' . check_plain($e['#value']) . '</textarea></div>';
}
function theme_select($variables) {
  $e = $variables['element'];
  return '<select class="form-select" id="' . $e['#id'] . '" name="' . $e['#name'] . '">' . form_select_options($e) . '</select>';
}
function theme_checkbox($variables) {
  $e = $variables['element'];
  return '<input type="checkbox" class="form-checkbox" id="' . $e['#id'] . '" name="' . $e['#name'] . '"> <label class="option" for="' . $e['#id'] . '">' . filter_xss_admin($e['#title']) . '</label>';
}
function theme_radio($variables) {
  $e = $variables['element'];
  return '<input type="radio" class="form-radio" id="' . $e['#id'] . '" name="' . $e['#name'] . '" value="' . $e['#return_value'] . '"> <label class="option" for="' . $e['#id'] . '">' . filter_xss_admin($e['#title']) . '</label>';
}
function theme_radios($variables) { return '<div class="form-radios">' . $variables['element']['#children'] . '</div>'; }
function theme_checkboxes($variables) { return '<div class="form-checkboxes">' . $variables['element']['#children'] . '</div>'; }
function theme_button($variables) {
  $e = $variables['element'];
  return '<input type="submit" class="form-submit btn btn-primary" id="' . $e['#id'] . '" name="' . $e['#name'] . '" value="' . check_plain($e['#value']) . '">';
}
function theme_status_messages($variables) {
  $out = '';
  foreach (drupal_get_messages() as $type => $messages) foreach ($messages as $m) $out .= '<div class="messages ' . $type . '">' . $m . '</div>';
  return $out;
}
function theme_password($variables) {
  $e = $variables['element'];
  element_set_attributes($e, array('id', 'name'));
  return '<input type="password" class="form-text"' . drupal_attributes($e['#attributes']) . '>';
}
function theme_file($variables) {
  $e = $variables['element'];
  element_set_attributes($e, array('id', 'name'));
  return '<input type="file" class="form-file"' . drupal_attributes($e['#attributes']) . '>';
}
function theme_container($variables) {
  $e = $variables['element'];
  return '<div' . drupal_attributes($e['#attributes']) . '>' . $e['#children'] . '</div>';
}
function theme_table($variables) { return '<table class="core-table"></table>'; }
function theme_pager($variables) { return '<ul class="pager"></ul>'; }
function drupal_get_query_parameters($query = NULL, $exclude = array('q')) {
  $query = $query === NULL ? $GLOBALS['adtrue_stub']['query'] : $query;
  return array_diff_key($query, array_flip($exclude));
}
/** hook implementations: $GLOBALS['adtrue_stub']['hooks'][$hook] lists the functions. */
function module_invoke_all($hook) {
  $args = array_slice(func_get_args(), 1);
  $out = array();
  $hooks = isset($GLOBALS['adtrue_stub']['hooks'][$hook]) ? $GLOBALS['adtrue_stub']['hooks'][$hook] : array();
  foreach ($hooks as $f) {
    $r = call_user_func_array($f, $args);
    if (isset($r) && is_array($r)) $out = array_merge_recursive($out, $r);
    elseif (isset($r)) $out[] = $r;
  }
  return $out;
}
/** Like core: every link, access checked. */
function menu_tree_all_data($menu_name) { return $GLOBALS['adtrue_stub']['menu_tree'][$menu_name]; }
/** Like core: children only for links in the active trail (or marked expanded), so other branches come back without 'below'. */
function menu_tree_page_data($menu_name) { return stub_prune_tree($GLOBALS['adtrue_stub']['menu_tree'][$menu_name]); }
function stub_prune_tree($tree) {
  foreach ($tree as $k => $branch) {
    $tree[$k]['below'] = stub_tree_has_path($branch['below']) ? stub_prune_tree($branch['below']) : array();
  }
  return $tree;
}
function stub_tree_has_path($tree) {
  foreach ((array) $tree as $branch) {
    if ($branch['link']['href'] === current_path() || stub_tree_has_path($branch['below'])) return TRUE;
  }
  return FALSE;
}
function decode_entities($text) { return html_entity_decode($text, ENT_QUOTES, 'UTF-8'); }
/** Like core: the active sort column from ?order, else the header's default. */
function tablesort_init($header) {
  $q = drupal_get_query_parameters();
  return array('name' => isset($q['order']) ? $q['order'] : '', 'sort' => isset($q['sort']) ? $q['sort'] : 'asc', 'query' => array_diff_key($q, array('order' => 1, 'sort' => 1)));
}
function tablesort_header($cell, $header, $ts) {
  if (is_array($cell) && isset($cell['field'])) {
    $active = $cell['data'] === $ts['name'];
    $sort = $active && $ts['sort'] === 'asc' ? 'desc' : 'asc';
    if ($active) $cell['class'][] = 'active';
    $cell['data'] = l($cell['data'], current_path(), array('attributes' => array('class' => array('sort')), 'query' => array_merge($ts['query'], array('sort' => $sort, 'order' => $cell['data']))));
    unset($cell['field'], $cell['sort']);
  }
  return $cell;
}
function theme_fieldset($variables) { return '<fieldset class="form-wrapper">' . $variables['element']['#children'] . '</fieldset>'; }
function theme_breadcrumb($variables) {
  return empty($variables['breadcrumb']) ? '' : '<h2 class="element-invisible">You are here</h2><div class="breadcrumb">' . implode(' » ', $variables['breadcrumb']) . '</div>';
}
function theme_menu_local_tasks($variables) {
  $out = '';
  if (!empty($variables['primary'])) $out .= '<ul class="tabs primary">' . render($variables['primary']) . '</ul>';
  if (!empty($variables['secondary'])) $out .= '<ul class="tabs secondary">' . render($variables['secondary']) . '</ul>';
  return $out;
}
function theme_menu_local_task($variables) {
  $link = $variables['element']['#link'];
  return '<li' . (!empty($variables['element']['#active']) ? ' class="active"' : '') . '>' . l($link['title'], $link['href']) . '</li>';
}
function theme_menu_local_action($variables) {
  $link = $variables['element']['#link'];
  return '<li>' . l($link['title'], $link['href']) . '</li>';
}

/** A tiny drupal_get_form(): form_alter, form_builder (#process + #after_build), then render. */
function stub_render_form($form, $form_id) {
  $state = array();
  $alter = $GLOBALS['adtrue_stub']['theme'] . '_form_alter';
  if (function_exists($alter)) $alter($form, $state, $form_id);
  $form = stub_form_builder($form, $state);
  $out = '';
  foreach (element_children($form) as $key) $out .= stub_render_element($form[$key]);
  $attributes = isset($form['#attributes']) ? $form['#attributes'] : array();
  return '<form id="' . str_replace('_', '-', $form_id) . '" method="post" action="#"' . drupal_attributes($attributes) . '>' . $out . '</form>';
}

/** form_builder(): builds children, then runs the form's #after_build callbacks. */
function stub_form_builder($form, &$state) {
  foreach (element_children($form) as $key) $form[$key] = stub_build_element($form[$key], array($key));
  if (isset($form['#after_build'])) {
    foreach ($form['#after_build'] as $function) $form = $function($form, $state);
  }
  return $form;
}

/** Defaults and #process of one element. Children made by #process do not get the parent's custom properties (as in core). */
function stub_build_element($e, $parents) {
  $key = end($parents);
  $id = 'edit-' . str_replace('_', '-', implode('-', $parents));
  $e += array('#title' => '', '#attributes' => array(), '#parents' => $parents, '#name' => $key, '#id' => $id);
  if (!isset($e['#value'])) $e['#value'] = isset($e['#default_value']) ? $e['#default_value'] : ($e['#type'] === 'checkboxes' ? array() : '');
  $type = $e['#type'];
  if ($type === 'submit' || $type === 'button') {
    $e['#name'] = 'op';
    $e += array('#button_type' => 'submit');
  }
  if ($type === 'checkbox') {
    $e += array('#return_value' => 1);
    $e['#checked'] = !empty($e['#value']);
  }
  // form_process_radios(): one radio per option, same #parents and #name as the group.
  if ($type === 'radios') {
    foreach ($e['#options'] as $value => $label) {
      $e[$value] = array('#type' => 'radio', '#title' => $label, '#return_value' => $value, '#value' => $e['#value'], '#name' => $e['#name'], '#id' => $e['#id'] . '-' . $value, '#attributes' => $e['#attributes'], '#parents' => $e['#parents']);
    }
  }
  // form_process_checkboxes() + form_process_checkbox(): one checkbox per option, #parents = group + key.
  if ($type === 'checkboxes') {
    foreach ($e['#options'] as $value => $label) {
      $checked = in_array((string) $value, array_map('strval', (array) $e['#value']), TRUE);
      $e[$value] = array('#type' => 'checkbox', '#title' => $label, '#return_value' => $value, '#value' => $checked ? $value : 0, '#checked' => $checked, '#name' => $e['#name'] . '[' . $value . ']', '#id' => $e['#id'] . '-' . $value, '#attributes' => $e['#attributes'], '#parents' => array_merge($e['#parents'], array($value)));
    }
  }
  // form_process_file(): the input is named files[<key>].
  if ($type === 'file') {
    $e['#name'] = 'files[' . $key . ']';
  }
  // #type actions: a container with the form-actions class (element_info('actions')).
  if ($type === 'actions') {
    $e['#attributes']['class'][] = 'form-actions';
  }
  if (in_array($type, array('fieldset', 'container', 'actions'), TRUE)) {
    foreach (element_children($e) as $k) $e[$k] = stub_build_element($e[$k], array_merge($parents, array($k)));
  }
  return $e;
}

/** drupal_render() of a built element: #theme, then the form_element wrapper. */
function stub_render_element($e) {
  $type = $e['#type'];
  if ($type === 'fieldset') {
    $children = '';
    foreach (element_children($e) as $k) $children .= stub_render_element($e[$k]);
    $e['#children'] = $children;
    return theme('fieldset', array('element' => $e));
  }
  if ($type === 'submit' || $type === 'button') {
    return theme('button', array('element' => $e));
  }
  if ($type === 'container' || $type === 'actions') {
    $children = '';
    foreach (element_children($e) as $k) $children .= stub_render_element($e[$k]);
    $e['#children'] = $children;
    return theme('container', array('element' => $e));
  }
  if ($type === 'radios' || $type === 'checkboxes') {
    $children = '';
    foreach (element_children($e) as $k) $children .= stub_render_element($e[$k]);
    $e['#children'] = $children;
    $e['#children'] = theme($type, array('element' => $e));
    return theme('form_element', array('element' => $e));
  }
  $e['#children'] = theme($type, array('element' => $e));
  return theme('form_element', array('element' => $e));
}
function drupal_valid_path($path) { return TRUE; }
function drupal_add_library($module, $name) {}
