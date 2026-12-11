<?php

/**
 * @file
 * AdTRUE UI for Drupal 7 forms (FAPI) and the page shell.
 *
 * Copy these functions into your theme's template.php and replace ADTRUE_THEME
 * with the theme's machine name (every function carries it, so two themes never
 * clash). PHP 5.6 compatible. Drupal 7 runs a theme's hook_form_alter only for
 * the active theme; for an admin theme, put the form_alter in a small module.
 *
 * A form renders AdTRUE markup only when it opts in, so forms that are not
 * converted yet keep the old (Tabler/Bootstrap) markup:
 *   - set $form['#adtrue_ui'] = TRUE in your module's form builder or form_alter, or
 *   - list the form_id in the variable: variable_set('adtrue_ui_forms', array('mymodule_screen_edit_form')).
 *     The form_id is the name of the form builder function passed to drupal_get_form()
 *     (for a builder mymodule_screen_edit_form(), the form_id is 'mymodule_screen_edit_form').
 *
 * Forms that do not opt in fall back to the base theme's function, else to core's.
 */

/**
 * Implements hook_form_alter(): an opted-in form is marked after it is built.
 *
 * hook_form_alter runs before form_builder, whose #process callbacks create the
 * options of radios and checkboxes; #after_build runs once they exist.
 */
function ADTRUE_THEME_form_alter(&$form, &$form_state, $form_id) {
  if (ADTRUE_THEME_at_form_enabled($form, $form_id)) {
    $form['#adtrue_ui'] = TRUE;
    $form['#after_build'][] = 'ADTRUE_THEME_at_after_build';
  }
}

/**
 * TRUE when the form asked for AdTRUE markup.
 */
function ADTRUE_THEME_at_form_enabled($form, $form_id) {
  return !empty($form['#adtrue_ui']) || in_array($form_id, variable_get('adtrue_ui_forms', array()), TRUE);
}

/**
 * Form #after_build callback: marks every built element, options included.
 */
function ADTRUE_THEME_at_after_build($element, &$form_state) {
  ADTRUE_THEME_at_mark($element);
  return $element;
}

/**
 * Sets #adtrue_ui on the element and all its children. Options of radios and
 * checkboxes also get #adtrue_group (the group's id, hint and required flag).
 */
function ADTRUE_THEME_at_mark(&$element, $group = NULL) {
  $element['#adtrue_ui'] = TRUE;
  if ($group) {
    $element['#adtrue_group'] = $group;
  }
  $type = isset($element['#type']) ? $element['#type'] : '';
  $children_group = NULL;
  if ($type === 'radios' || $type === 'checkboxes') {
    $children_group = array(
      'id' => $element['#id'],
      'description' => !empty($element['#description']),
    );
  }
  foreach (element_children($element) as $key) {
    ADTRUE_THEME_at_mark($element[$key], $children_group);
  }
}

/**
 * Renders a hook the way the base theme (else core) does: used for forms not opted in.
 */
function ADTRUE_THEME_at_fallback($hook, $variables) {
  if (!empty($GLOBALS['base_theme_info'])) {
    // Listed from the top-most ancestor down to the direct parent: the nearest one wins.
    foreach (array_reverse($GLOBALS['base_theme_info']) as $base) {
      $function = $base->name . '_' . $hook;
      if (function_exists($function)) {
        return $function($variables);
      }
    }
  }
  $function = 'theme_' . $hook;
  return $function($variables);
}

/**
 * An element's #title, filtered like core's theme_form_element_label().
 */
function ADTRUE_THEME_at_title($element) {
  return isset($element['#title']) ? filter_xss_admin($element['#title']) : '';
}

/**
 * AdTRUE classes first, then the classes already in #attributes.
 */
function ADTRUE_THEME_at_classes($attributes, $classes) {
  $own = isset($attributes['class']) ? (array) $attributes['class'] : array();
  $attributes['class'] = array_merge($classes, $own);
  return $attributes;
}

/**
 * Ids of the hint and error paragraphs that describe a control (the group's, for an option).
 */
function ADTRUE_THEME_at_described_by($element) {
  $id = $element['#id'];
  $hint = !empty($element['#description']);
  if (!empty($element['#adtrue_group'])) {
    $id = $element['#adtrue_group']['id'];
    $hint = $element['#adtrue_group']['description'];
  }
  $ids = array();
  if ($hint) {
    $ids[] = $id . '-h';
  }
  if (form_get_error($element)) {
    $ids[] = $id . '-e';
  }
  return $ids;
}

/**
 * aria-invalid and aria-describedby of a control.
 */
function ADTRUE_THEME_at_state_attributes($element, $attributes) {
  if (form_get_error($element)) {
    $attributes['aria-invalid'] = 'true';
  }
  $described = ADTRUE_THEME_at_described_by($element);
  if ($described) {
    $attributes['aria-describedby'] = implode(' ', $described);
  }
  return $attributes;
}

/**
 * Common attributes of a text-like control: id, name, value, classes, errors, descriptions.
 */
function ADTRUE_THEME_at_control_attributes($element, $classes) {
  element_set_attributes($element, array('id', 'name', 'value', 'size', 'maxlength', 'placeholder'));
  $attributes = ADTRUE_THEME_at_classes($element['#attributes'], $classes);
  if (!empty($element['#required'])) {
    $attributes['required'] = 'required';
  }
  return ADTRUE_THEME_at_state_attributes($element, $attributes);
}

/**
 * Field label, following #title_display: before / after (shown), invisible (screen readers only), none / attribute (no label).
 */
function ADTRUE_THEME_at_label($element) {
  $display = isset($element['#title_display']) ? $element['#title_display'] : 'before';
  if (!isset($element['#title']) || $element['#title'] === '' || $display === 'none' || $display === 'attribute') {
    return '';
  }
  $class = 'at-field__label' . ($display === 'invisible' ? ' at-sr-only' : '');
  return '<label class="' . $class . '" for="' . $element['#id'] . '">' . ADTRUE_THEME_at_title($element) . '</label>';
}

/**
 * Field wrapper: label, control, hint, error (at-field). Radios and checkboxes are a fieldset with a legend.
 */
/**
 * Drupal core's field classes, kept next to at-field: misc/states.js (#states) and autocomplete find fields by them.
 * With $group, the class core puts on a radios / checkboxes wrapper.
 */
function ADTRUE_THEME_at_core_classes($element, $group = FALSE) {
  if ($group) {
    return ' form-wrapper';
  }
  $classes = ' form-item';
  if (!empty($element['#type'])) {
    $classes .= ' form-type-' . strtr($element['#type'], '_', '-');
  }
  if (!empty($element['#name'])) {
    $classes .= ' form-item-' . strtr($element['#name'], array(' ' => '-', '_' => '-', '[' => '-', ']' => ''));
  }
  return check_plain($classes);
}

function ADTRUE_THEME_form_element($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('form_element', $variables);
  }
  $children = $element['#children'];
  // Options of radios / checkboxes: their group prints the hint and the error.
  if (!empty($element['#adtrue_group'])) {
    return $children;
  }
  $type = isset($element['#type']) ? $element['#type'] : '';
  $id = isset($element['#id']) ? $element['#id'] : '';
  $display = isset($element['#title_display']) ? $element['#title_display'] : 'before';
  $hint = '';
  if (!empty($element['#description'])) {
    $hint = '<p class="at-field__hint" id="' . $id . '-h">' . $element['#description'] . '</p>';
  }
  $error = form_get_error($element);
  $error = $error ? '<p class="at-field__error" id="' . $id . '-e">' . $error . '</p>' : '';
  $class = 'at-field' . (!empty($element['#required']) ? ' at-field--required' : '') . ADTRUE_THEME_at_core_classes($element);
  // A single checkbox or radio carries its own label (at-checkbox / at-radio).
  if ($type === 'checkbox' || $type === 'radio') {
    return '<div class="at-field' . ADTRUE_THEME_at_core_classes($element) . '">' . $children . $hint . $error . '</div>';
  }
  if ($type === 'radios' || $type === 'checkboxes') {
    $legend = '';
    if (isset($element['#title']) && $element['#title'] !== '' && $display !== 'none') {
      $legend = '<legend class="at-radio__legend at-field__label' . ($display === 'invisible' ? ' at-sr-only' : '') . '">' . ADTRUE_THEME_at_title($element) . '</legend>';
    }
    // form-wrapper: Drupal's group class, which #states also looks for.
    return '<div class="' . $class . ADTRUE_THEME_at_core_classes(array(), TRUE) . '"><fieldset class="at-radio__group" id="' . $id . '">' . $legend . $children . '</fieldset>' . $hint . $error . '</div>';
  }
  // Text fields print #field_prefix / #field_suffix inside at-input__wrap; other controls get them as text.
  $prefix = '';
  $suffix = '';
  if ($type !== 'textfield') {
    $prefix = isset($element['#field_prefix']) && $element['#field_prefix'] !== '' ? '<span>' . $element['#field_prefix'] . '</span> ' : '';
    $suffix = isset($element['#field_suffix']) && $element['#field_suffix'] !== '' ? ' <span>' . $element['#field_suffix'] . '</span>' : '';
  }
  $label = ADTRUE_THEME_at_label($element);
  $output = '<div class="' . $class . '">' . ($display === 'after' ? '' : $label);
  $output .= '<div class="at-field__control">' . $prefix . $children . $suffix . '</div>' . ($display === 'after' ? $label : '');
  return $output . $hint . $error . '</div>';
}

/**
 * Text field (at-input), with #field_prefix / #field_suffix and #autocomplete_path like core.
 */
function ADTRUE_THEME_textfield($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('textfield', $variables);
  }
  $element['#attributes']['type'] = 'text';
  $prefix = isset($element['#field_prefix']) && $element['#field_prefix'] !== '' ? $element['#field_prefix'] : '';
  $suffix = isset($element['#field_suffix']) && $element['#field_suffix'] !== '' ? $element['#field_suffix'] : '';
  $classes = array('at-input');
  if ($prefix !== '') {
    $classes[] = 'at-input--prefix';
  }
  if ($suffix !== '') {
    $classes[] = 'at-input--suffix';
  }
  $output = '<input' . drupal_attributes(ADTRUE_THEME_at_control_attributes($element, $classes)) . '>';
  if ($prefix !== '' || $suffix !== '') {
    $output = '<div class="at-input__wrap">'
      . ($prefix !== '' ? '<span class="at-input__prefix">' . $prefix . '</span>' : '')
      . $output
      . ($suffix !== '' ? '<span class="at-input__suffix">' . $suffix . '</span>' : '')
      . '</div>';
  }
  // Autocomplete: the hidden input.autocomplete that misc/autocomplete.js reads, as core prints it.
  // (Core also adds the class form-autocomplete to the field; it only shows the throbber image.)
  $autocomplete = NULL;
  if (!empty($element['#autocomplete_input'])) {
    $autocomplete = array('id' => $element['#autocomplete_input']['#id'], 'value' => $element['#autocomplete_input']['#url_value']);
  }
  elseif (!empty($element['#autocomplete_path']) && drupal_valid_path($element['#autocomplete_path'])) {
    $autocomplete = array('id' => $element['#id'] . '-autocomplete', 'value' => url($element['#autocomplete_path'], array('absolute' => TRUE)));
  }
  if ($autocomplete) {
    drupal_add_library('system', 'drupal.autocomplete');
    $autocomplete += array('type' => 'hidden', 'disabled' => 'disabled', 'class' => array('autocomplete'));
    $output .= '<input' . drupal_attributes($autocomplete) . '>';
  }
  return $output;
}

/**
 * Text area (at-textarea).
 */
function ADTRUE_THEME_textarea($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('textarea', $variables);
  }
  $attributes = ADTRUE_THEME_at_control_attributes($element, array('at-textarea'));
  unset($attributes['value']);
  $attributes['rows'] = isset($element['#rows']) ? $element['#rows'] : 3;
  return '<textarea' . drupal_attributes($attributes) . '>' . check_plain($element['#value']) . '</textarea>';
}

/**
 * Select (at-select wrapper + at-select__control).
 */
function ADTRUE_THEME_select($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('select', $variables);
  }
  $attributes = ADTRUE_THEME_at_control_attributes($element, array('at-select__control'));
  unset($attributes['value']);
  return '<div class="at-select"><select' . drupal_attributes($attributes) . '>' . form_select_options($element) . '</select></div>';
}

/**
 * Label text of a checkbox or radio (screen readers only when #title_display is 'invisible').
 */
function ADTRUE_THEME_at_option_label($element, $class) {
  $invisible = isset($element['#title_display']) && $element['#title_display'] === 'invisible';
  return '<span class="' . $class . ($invisible ? ' at-sr-only' : '') . '">' . ADTRUE_THEME_at_title($element) . '</span>';
}

/**
 * Checkbox with its label (at-checkbox).
 */
function ADTRUE_THEME_checkbox($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('checkbox', $variables);
  }
  element_set_attributes($element, array('id', 'name', '#return_value' => 'value'));
  $attributes = ADTRUE_THEME_at_classes($element['#attributes'], array('at-checkbox__input'));
  $attributes['type'] = 'checkbox';
  if (!empty($element['#checked'])) {
    $attributes['checked'] = 'checked';
  }
  $attributes = ADTRUE_THEME_at_state_attributes($element, $attributes);
  return '<label class="at-checkbox"><input' . drupal_attributes($attributes) . '><span class="at-checkbox__box"></span>' . ADTRUE_THEME_at_option_label($element, 'at-checkbox__label') . '</label>';
}

/**
 * One radio with its label (at-radio).
 */
function ADTRUE_THEME_radio($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('radio', $variables);
  }
  element_set_attributes($element, array('id', 'name', '#return_value' => 'value'));
  $attributes = ADTRUE_THEME_at_classes($element['#attributes'], array('at-radio__input'));
  $attributes['type'] = 'radio';
  if (isset($element['#return_value']) && $element['#value'] !== FALSE && $element['#value'] == $element['#return_value']) {
    $attributes['checked'] = 'checked';
  }
  $attributes = ADTRUE_THEME_at_state_attributes($element, $attributes);
  return '<label class="at-radio"><input' . drupal_attributes($attributes) . '><span class="at-radio__box"></span>' . ADTRUE_THEME_at_option_label($element, 'at-radio__label') . '</label>';
}

/**
 * Radios container: the fieldset comes from ADTRUE_THEME_form_element().
 */
function ADTRUE_THEME_radios($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('radios', $variables);
  }
  return isset($element['#children']) ? $element['#children'] : '';
}

/**
 * Checkboxes container: the fieldset comes from ADTRUE_THEME_form_element().
 */
function ADTRUE_THEME_checkboxes($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('checkboxes', $variables);
  }
  return isset($element['#children']) ? $element['#children'] : '';
}

/**
 * Buttons (always type="submit", like core): the element keyed 'submit' is the filled primary action; set #adtrue_variant ('filled', 'light', 'outline', 'subtle', or '' for the default look) and #adtrue_color ('danger'…) to change it. Pre-1.0 values ('primary', 'secondary', 'ghost', 'danger') still map to the new axes.
 */
function ADTRUE_THEME_button($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('button', $variables);
  }
  $key = end($element['#parents']);
  $variant = isset($element['#adtrue_variant']) ? $element['#adtrue_variant'] : ($key === 'submit' ? 'filled' : '');
  $color = !empty($element['#adtrue_color']) ? $element['#adtrue_color'] : '';
  // Values documented before 1.0 (one axis) map to variant × color.
  $legacy = array('primary' => array('filled', ''), 'secondary' => array('', ''), 'ghost' => array('subtle', 'gray'), 'danger' => array('filled', 'danger'));
  if (isset($legacy[$variant])) {
    list($variant, $legacy_color) = $legacy[$variant];
    $color = $color !== '' ? $color : $legacy_color;
  }
  $classes = array('at-btn');
  if ($variant !== '') {
    $classes[] = 'at-btn--' . $variant;
  }
  if ($color !== '' && $color !== 'primary') {
    $classes[] = 'at-btn--' . $color;
  }
  element_set_attributes($element, array('id', 'name', 'value'));
  $attributes = ADTRUE_THEME_at_classes($element['#attributes'], $classes);
  $attributes['type'] = 'submit';
  // A <button> (not <input>) can hold an icon and the label span; Drupal still finds the clicked button by name / value in $_POST.
  $icon = !empty($element['#adtrue_icon']) ? ADTRUE_THEME_at_icon($element['#adtrue_icon'], 16) : '';
  return '<button' . drupal_attributes($attributes) . '>' . $icon . '<span class="at-btn__label">' . check_plain($element['#value']) . '</span></button>';
}

/**
 * A Tabler icon from the sprite of the active theme ($name is the Tabler name, e.g. 'upload').
 */
function ADTRUE_THEME_at_icon($name, $size = 20) {
  return '<svg class="at-icon" width="' . (int) $size . '" height="' . (int) $size . '" aria-hidden="true" focusable="false"><use href="' . check_plain(ADTRUE_THEME_at_sprite()) . '#at-icon-' . check_plain($name) . '"/></svg>';
}

/**
 * URL of the icon sprite: it ships with the active theme, also for templates that live in a module.
 */
function ADTRUE_THEME_at_sprite() {
  return base_path() . drupal_get_path('theme', $GLOBALS['theme']) . '/adtrue-ui/icons/sprite.svg';
}

/**
 * Fieldset as a titled card (at-card).
 */
function ADTRUE_THEME_fieldset($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('fieldset', $variables);
  }
  $body = '<div class="at-card__body at-stack at-stack--gap-4">' . $element['#children'] . '</div>';
  if (!isset($element['#title']) || $element['#title'] === '') {
    return '<section class="at-card">' . $body . '</section>';
  }
  $id = $element['#id'] . '-t';
  return '<section class="at-card" aria-labelledby="' . $id . '"><header class="at-card__header"><h2 class="at-card__title" id="' . $id . '">' . ADTRUE_THEME_at_title($element) . '</h2></header>' . $body . '</section>';
}

/**
 * Implements template_preprocess(): $adtrue_sprite (icon sprite URL) in every template.
 *
 * The sprite ships with the active theme, also for templates that live in a module.
 */
function ADTRUE_THEME_preprocess(&$variables, $hook) {
  $variables['adtrue_sprite'] = ADTRUE_THEME_at_sprite();
}

/**
 * Implements template_preprocess_page(): sidebar items for page.tpl.php, and the page's primary local action.
 *
 * Menu links set their icon with the 'data-icon' attribute (an icon name from
 * ai/tokens.md, Icons). Links that still carry a Font Awesome name ('data-fa')
 * are mapped by the pairs in ADTRUE_THEME_at_menu_icon() below (fa-* icon names are not
 * in migrate-map.json); add your menu's Font Awesome names there.
 * 'title' is escaped here; page.tpl.php escapes 'href' and 'icon'.
 */
function ADTRUE_THEME_preprocess_page(&$variables) {
  $items = array();
  foreach ($variables['main_menu'] as $link) {
    $items[] = array(
      'title' => check_plain($link['title']),
      'href' => url($link['href']),
      'icon' => ADTRUE_THEME_at_menu_icon($link),
      'current' => $link['href'] === current_path(),
    );
  }
  $variables['adtrue_menu'] = $items;
  // The page's primary action: the first local action shown (ordered by #weight, as drupal_render() does) is a
  // filled button (see ADTRUE_THEME_menu_local_action()).
  if (!empty($variables['action_links'])) {
    foreach (element_children($variables['action_links'], TRUE) as $key) {
      if (empty($variables['action_links'][$key]['#adtrue_secondary'])) {
        $variables['action_links'][$key]['#adtrue_primary'] = TRUE;
      }
      break;
    }
  }
}

/**
 * Icon name of a menu link: 'data-icon', else a known Font Awesome name ('data-fa'), else 'dashboard'.
 */
function ADTRUE_THEME_at_menu_icon($link) {
  $fa = array('home' => 'layout-dashboard', 'desktop' => 'device-desktop', 'television' => 'device-desktop', 'film' => 'photo-video', 'music' => 'playlist', 'bar-chart' => 'chart-bar', 'cog' => 'settings', 'user' => 'user', 'users' => 'users', 'calendar' => 'calendar-month');
  if (isset($link['attributes']['data-icon'])) {
    return $link['attributes']['data-icon'];
  }
  if (isset($link['attributes']['data-fa']) && isset($fa[$link['attributes']['data-fa']])) {
    return $fa[$link['attributes']['data-fa']];
  }
  return 'layout-dashboard';
}

/**
 * Status messages as AdTRUE alerts (one per message).
 */
function ADTRUE_THEME_status_messages($variables) {
  $tones = array('status' => 'success', 'warning' => 'warning', 'error' => 'danger');
  $output = '';
  foreach (drupal_get_messages($variables['display']) as $type => $messages) {
    $tone = isset($tones[$type]) ? $tones[$type] : 'info';
    $role = $tone === 'danger' || $tone === 'warning' ? 'alert' : 'status';
    foreach ($messages as $message) {
      $output .= '<div class="at-alert at-alert--' . $tone . '" role="' . $role . '"><div class="at-alert__body"><p class="at-alert__text">' . $message . '</p></div></div>';
    }
  }
  return $output;
}

/**
 * Breadcrumb ($breadcrumb in page.tpl.php) as at-breadcrumb. Items are links made by l().
 */
function ADTRUE_THEME_breadcrumb($variables) {
  if (empty($variables['breadcrumb'])) {
    return '';
  }
  $items = '';
  foreach ($variables['breadcrumb'] as $link) {
    if (preg_match('/^<a\b[^>]*\bclass="/', $link)) {
      $link = preg_replace('/^(<a\b[^>]*\bclass=")/', '$1at-breadcrumb__link ', $link, 1);
    }
    else {
      $link = preg_replace('/^<a\b/', '<a class="at-breadcrumb__link"', $link, 1);
    }
    $items .= '<li class="at-breadcrumb__item">' . $link . '</li>';
  }
  return '<nav class="at-breadcrumb" aria-label="' . t('You are here') . '"><ol class="at-breadcrumb__list">' . $items . '</ol></nav>';
}

/**
 * Local tasks ($tabs in page.tpl.php) as link tabs (at-tabs, active tab aria-current="page").
 */
function ADTRUE_THEME_menu_local_tasks(&$variables) {
  $output = '';
  foreach (array('primary' => t('Primary tabs'), 'secondary' => t('Secondary tabs')) as $key => $label) {
    if (!empty($variables[$key])) {
      $output .= '<div class="at-tabs"><nav class="at-tabs__list" aria-label="' . $label . '">' . drupal_render($variables[$key]) . '</nav></div>';
    }
  }
  return $output;
}

/**
 * Text and URL of a menu link (#link of a local task or action).
 */
function ADTRUE_THEME_at_menu_link($link) {
  $options = isset($link['localized_options']) ? $link['localized_options'] : array();
  return array(
    'text' => !empty($options['html']) ? $link['title'] : check_plain($link['title']),
    'href' => check_plain(url($link['href'], $options)),
  );
}

/**
 * One local task (tab).
 */
function ADTRUE_THEME_menu_local_task($variables) {
  $link = ADTRUE_THEME_at_menu_link($variables['element']['#link']);
  $current = !empty($variables['element']['#active']) ? ' aria-current="page"' : '';
  return '<a class="at-tabs__tab" href="' . $link['href'] . '"' . $current . '>' . $link['text'] . '</a>';
}

/**
 * One local action ($action_links in page.tpl.php), shown in the page header actions: the first is the page's primary
 * action (filled button), the rest text links (at-page-header__link).
 */
function ADTRUE_THEME_menu_local_action($variables) {
  $element = $variables['element'];
  $link = ADTRUE_THEME_at_menu_link($element['#link']);
  // The page's primary action (the first local action, marked in ADTRUE_THEME_preprocess_page()) is a filled button;
  // the others, and actions printed elsewhere (blocks), are text links. '#adtrue_secondary' => TRUE keeps the first
  // one a text link too.
  if (!empty($element['#adtrue_primary'])) {
    return '<a class="at-btn at-btn--filled" href="' . $link['href'] . '"><span class="at-btn__label">' . $link['text'] . '</span></a>';
  }
  return '<a class="at-page-header__link" href="' . $link['href'] . '">' . $link['text'] . '</a>';
}
