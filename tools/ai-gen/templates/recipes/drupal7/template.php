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
 * Fieldset as a titled card (at-card); a #collapsible fieldset as an accordion item (at-accordion).
 */
function ADTRUE_THEME_fieldset($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('fieldset', $variables);
  }
  // #collapsible: an accordion item (a native <details>, no collapse.js needed); open unless #collapsed, or when a field inside has an error.
  $description = !empty($element['#description']) ? '<p>' . $element['#description'] . '</p>' : '';
  $children = $description . $element['#children'];
  // The fieldset's id, its own classes and core's form-wrapper: #states (misc/states.js) toggles
  // closest('.form-wrapper') of that id.
  $own = isset($element['#attributes']) ? $element['#attributes'] : array();
  $own['id'] = $element['#id'];
  if (!empty($element['#collapsible'])) {
    $attributes = ADTRUE_THEME_at_classes($own, array('at-accordion__item'));
    $attributes['class'][] = trim(ADTRUE_THEME_at_core_classes(array(), TRUE));
    $open = empty($element['#collapsed']) || strpos($element['#children'], 'aria-invalid="true"') !== FALSE ? ' open' : '';
    $title = isset($element['#title']) ? ADTRUE_THEME_at_title($element) : '';
    return '<div class="at-accordion"><details' . drupal_attributes($attributes) . $open . '><summary class="at-accordion__control">' . $title . ADTRUE_THEME_at_icon('chevron-down', 16) . '</summary><div class="at-accordion__panel at-stack at-stack--gap-4">' . $children . '</div></details></div>';
  }
  $attributes = ADTRUE_THEME_at_classes($own, array('at-card'));
  $attributes['class'][] = trim(ADTRUE_THEME_at_core_classes(array(), TRUE));
  $body = '<div class="at-card__body at-stack at-stack--gap-4">' . $children . '</div>';
  if (!isset($element['#title']) || $element['#title'] === '') {
    return '<section' . drupal_attributes($attributes) . '>' . $body . '</section>';
  }
  $id = $element['#id'] . '-t';
  $attributes['aria-labelledby'] = $id;
  return '<section' . drupal_attributes($attributes) . '><header class="at-card__header"><h2 class="at-card__title" id="' . $id . '">' . ADTRUE_THEME_at_title($element) . '</h2></header>' . $body . '</section>';
}

/**
 * Password field (at-password-input: the show / hide button comes from adtrue.js).
 */
function ADTRUE_THEME_password($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('password', $variables);
  }
  $attributes = ADTRUE_THEME_at_control_attributes($element, array('at-input', 'at-password-input__control'));
  // Like core: a password is never printed back.
  unset($attributes['value']);
  $attributes['type'] = 'password';
  return '<div class="at-password-input" data-at-password-input><input' . drupal_attributes($attributes) . '></div>';
}

/**
 * File field (at-upload): a drop zone around core's input, which keeps its name (files[<key>]) for file_save_upload().
 */
function ADTRUE_THEME_file($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('file', $variables);
  }
  element_set_attributes($element, array('id', 'name', 'size'));
  // core's form-file stays: file.js and AJAX uploads find the input by it.
  $attributes = ADTRUE_THEME_at_classes($element['#attributes'], array('at-upload__input', 'form-file'));
  $attributes['type'] = 'file';
  if (!empty($element['#required'])) {
    $attributes['required'] = 'required';
  }
  $id = $element['#id'];
  $attributes = ADTRUE_THEME_at_state_attributes($element, $attributes);
  // The upload's own message (file too large, wrong type) comes from adtrue.js.
  $attributes['aria-describedby'] = trim((isset($attributes['aria-describedby']) ? $attributes['aria-describedby'] : '') . ' ' . $id . '-u');
  return '<div class="at-upload" data-at-upload>'
    . '<label class="at-upload__zone" for="' . $id . '">' . ADTRUE_THEME_at_icon('upload', 24) . '<span class="at-upload__text">' . t('Drop a file here or !choose', array('!choose' => '<span class="at-upload__browse">' . t('choose a file') . '</span>')) . '</span></label>'
    . '<input' . drupal_attributes($attributes) . '>'
    . '<p class="at-upload__error" id="' . $id . '-u" role="alert" hidden></p>'
    . '<ul class="at-upload__list" aria-label="' . check_plain(t('Selected files')) . '"></ul>'
    . '</div>';
}

/**
 * Container: the form's actions (#type 'actions', class form-actions) become at-form-actions; other containers
 * an at-stack that keeps core's form-wrapper class.
 */
function ADTRUE_THEME_container($variables) {
  $element = $variables['element'];
  if (empty($element['#adtrue_ui'])) {
    return ADTRUE_THEME_at_fallback('container', $variables);
  }
  $attributes = isset($element['#attributes']) ? $element['#attributes'] : array();
  if (!isset($attributes['id']) && isset($element['#id'])) {
    $attributes['id'] = $element['#id'];
  }
  $classes = isset($attributes['class']) ? (array) $attributes['class'] : array();
  // form-actions and form-wrapper stay: core JS and #states look for them. Other containers stack their fields.
  if (in_array('form-actions', $classes, TRUE)) {
    $attributes = ADTRUE_THEME_at_classes($attributes, array('at-form-actions'));
  }
  else {
    $attributes = ADTRUE_THEME_at_classes($attributes, array('at-stack', 'at-stack--gap-4'));
    $attributes['class'][] = trim(ADTRUE_THEME_at_core_classes(array(), TRUE));
  }
  return '<div' . drupal_attributes($attributes) . '>' . $element['#children'] . '</div>';
}

/**
 * TRUE when a table or pager asked for AdTRUE markup: 'adtrue_ui' => TRUE in theme('table' | 'pager', ...),
 * or variable_set('adtrue_ui_tables', TRUE) for the whole site.
 */
function ADTRUE_THEME_at_list_enabled($variables) {
  return !empty($variables['adtrue_ui']) || variable_get('adtrue_ui_tables', FALSE);
}

/**
 * A table cell as (data, attributes): a string, or an array with 'data' and attributes like core.
 */
function ADTRUE_THEME_at_cell($cell) {
  if (!is_array($cell)) {
    return array($cell, array());
  }
  $data = isset($cell['data']) ? $cell['data'] : '';
  // Like core's _theme_table_cell(): a render array (a weight select, operation links) is rendered.
  if (is_array($data)) {
    $data = drupal_render($data);
  }
  unset($cell['data'], $cell['field'], $cell['sort']);
  return array($data, $cell);
}

/**
 * Table (at-table): th scope, data-label on every cell from its column header (rows stack as cards on phones),
 * sort links (at-table__sort, aria-sort) with the query core's tablesort keeps. Cell data is printed as given, like core: escape it where you build the rows.
 * Rows of a tabledrag table keep their 'draggable' class; adtrue_ui.js styles core's handle as at-drag-handle.
 */
function ADTRUE_THEME_table($variables) {
  if (!ADTRUE_THEME_at_list_enabled($variables)) {
    return ADTRUE_THEME_at_fallback('table', $variables);
  }
  $header = isset($variables['header']) ? (array) $variables['header'] : array();
  $rows = isset($variables['rows']) ? (array) $variables['rows'] : array();
  $attributes = ADTRUE_THEME_at_classes(isset($variables['attributes']) ? $variables['attributes'] : array(), array('at-table'));
  $ts = array();
  foreach ($header as $cell) {
    if (is_array($cell) && isset($cell['field'])) {
      $ts = tablesort_init($header);
      break;
    }
  }
  $labels = array();
  $head = '';
  foreach ($header as $cell) {
    list($text, $cell_attributes) = ADTRUE_THEME_at_cell($cell);
    $data = $text;
    // A sortable column (core's 'field'): an at-table__sort link with the query tablesort keeps, and aria-sort.
    if ($ts && is_array($cell) && isset($cell['field'])) {
      $active = $text === $ts['name'];
      $sort = $active && $ts['sort'] === 'asc' ? 'desc' : 'asc';
      $cell_attributes['aria-sort'] = $active ? ($ts['sort'] === 'asc' ? 'ascending' : 'descending') : 'none';
      $href = url(current_path(), array('query' => array_merge($ts['query'], array('sort' => $sort, 'order' => $text))));
      $data = '<a class="at-table__sort" href="' . check_plain($href) . '">' . $text . ADTRUE_THEME_at_icon('chevron-down', 16) . '</a>';
    }
    $span = isset($cell_attributes['colspan']) ? max(1, (int) $cell_attributes['colspan']) : 1;
    for ($i = 0; $i < $span; $i++) {
      $labels[] = trim(decode_entities(strip_tags($text)));
    }
    $cell_attributes['scope'] = 'col';
    $head .= '<th' . drupal_attributes($cell_attributes) . '>' . $data . '</th>';
  }
  $body = '';
  foreach ($rows as $row) {
    $row_attributes = array();
    if (isset($row['data'])) {
      $cells = $row['data'];
      $row_attributes = $row;
      unset($row_attributes['data'], $row_attributes['no_striping']);
    }
    else {
      $cells = $row;
    }
    $body .= '<tr' . drupal_attributes($row_attributes) . '>';
    $column = 0;
    foreach ($cells as $cell) {
      list($data, $cell_attributes) = ADTRUE_THEME_at_cell($cell);
      $span = isset($cell_attributes['colspan']) ? max(1, (int) $cell_attributes['colspan']) : 1;
      if (!empty($cell_attributes['header'])) {
        unset($cell_attributes['header']);
        $cell_attributes['scope'] = 'row';
        $body .= '<th' . drupal_attributes($cell_attributes) . '>' . $data . '</th>';
      }
      else {
        $cell_attributes['data-label'] = isset($labels[$column]) ? $labels[$column] : '';
        $body .= '<td' . drupal_attributes($cell_attributes) . '>' . $data . '</td>';
      }
      $column += $span;
    }
    $body .= '</tr>';
  }
  if (!$rows && isset($variables['empty']) && $variables['empty'] !== '') {
    $body = '<tr><td colspan="' . max(1, count($labels)) . '" data-label="">' . $variables['empty'] . '</td></tr>';
  }
  $caption = isset($variables['caption']) && $variables['caption'] !== '' ? '<caption>' . $variables['caption'] . '</caption>' : '';
  return '<div class="at-table-wrap"><table' . drupal_attributes($attributes) . '>' . $caption
    . ($head !== '' ? '<thead><tr>' . $head . '</tr></thead>' : '')
    . '<tbody>' . $body . '</tbody></table></div>';
}

/**
 * Pager (at-pagination): previous / next, the first and last page, a window around the current one,
 * and the current query string kept on every link (filters survive paging).
 */
function ADTRUE_THEME_pager($variables) {
  if (!ADTRUE_THEME_at_list_enabled($variables)) {
    return ADTRUE_THEME_at_fallback('pager', $variables);
  }
  global $pager_page_array, $pager_total;
  $element = isset($variables['element']) ? (int) $variables['element'] : 0;
  $quantity = isset($variables['quantity']) ? max(3, (int) $variables['quantity']) : 9;
  $parameters = isset($variables['parameters']) ? (array) $variables['parameters'] : array();
  if (empty($pager_total[$element]) || $pager_total[$element] <= 1) {
    return '';
  }
  $total = (int) $pager_total[$element];
  $current = isset($pager_page_array[$element]) ? (int) $pager_page_array[$element] : 0;
  $first = max(0, min($current - (int) floor(($quantity - 1) / 2), $total - $quantity));
  $last = min($total - 1, $first + $quantity - 1);
  // An ellipsis stands for two pages or more: next to a single hidden page, that page is shown instead.
  if ($first === 2) {
    $first = 1;
  }
  if ($last === $total - 3) {
    $last = $total - 2;
  }
  $items = '';
  if ($first > 0) {
    $items .= '<li><a class="at-pagination__page" href="' . check_plain(ADTRUE_THEME_at_pager_url(0, $element, $parameters)) . '">1</a></li>';
    if ($first > 1) {
      $items .= '<li><span class="at-pagination__ellipsis" aria-hidden="true">…</span></li>';
    }
  }
  for ($page = $first; $page <= $last; $page++) {
    $current_attr = $page === $current ? ' aria-current="page"' : '';
    $items .= '<li><a class="at-pagination__page" href="' . check_plain(ADTRUE_THEME_at_pager_url($page, $element, $parameters)) . '"' . $current_attr . '>' . ($page + 1) . '</a></li>';
  }
  if ($last < $total - 1) {
    if ($last < $total - 2) {
      $items .= '<li><span class="at-pagination__ellipsis" aria-hidden="true">…</span></li>';
    }
    $items .= '<li><a class="at-pagination__page" href="' . check_plain(ADTRUE_THEME_at_pager_url($total - 1, $element, $parameters)) . '">' . $total . '</a></li>';
  }
  $prev_icon = ADTRUE_THEME_at_icon('chevron-left', 16);
  $next_icon = ADTRUE_THEME_at_icon('chevron-right', 16);
  $prev = $current > 0
    ? '<a class="at-pagination__prev" href="' . check_plain(ADTRUE_THEME_at_pager_url($current - 1, $element, $parameters)) . '" aria-label="' . check_plain(t('Previous page')) . '">' . $prev_icon . '</a>'
    : '<span class="at-pagination__prev" aria-hidden="true">' . $prev_icon . '</span>';
  $next = $current < $total - 1
    ? '<a class="at-pagination__next" href="' . check_plain(ADTRUE_THEME_at_pager_url($current + 1, $element, $parameters)) . '" aria-label="' . check_plain(t('Next page')) . '">' . $next_icon . '</a>'
    : '<span class="at-pagination__next" aria-hidden="true">' . $next_icon . '</span>';
  return '<nav class="at-pagination" aria-label="' . check_plain(t('Pages')) . '">' . $prev . '<ol class="at-pagination__list">' . $items . '</ol>'
    . '<span class="at-pagination__summary">' . t('Page @current of @total', array('@current' => $current + 1, '@total' => $total)) . '</span>' . $next . '</nav>';
}

/**
 * URL of one page of pager $element: the current path and query (filters, sort) with ?page set as core sets it
 * (a comma list when a page has several pagers; left out on the first page).
 */
function ADTRUE_THEME_at_pager_url($page, $element, $parameters) {
  global $pager_page_array;
  $query = array_merge(drupal_get_query_parameters(NULL, array('q', 'page')), $parameters);
  $pages = array();
  $max = max(array_merge(array($element), array_keys((array) $pager_page_array)));
  for ($i = 0; $i <= $max; $i++) {
    $pages[$i] = $i === $element ? $page : (isset($pager_page_array[$i]) ? (int) $pager_page_array[$i] : 0);
  }
  if (array_filter($pages)) {
    $query['page'] = implode(',', $pages);
  }
  return url(current_path(), array('query' => $query));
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
 * Implements template_preprocess_page(): sidebar entries for page.tpl.php ($adtrue_nav), and the page's primary local action.
 *
 * With variable_set('adtrue_ui_menu', '<menu name>') the sidebar is built from that menu's whole tree
 * (menu_tree_all_data(), access checked; see ADTRUE_THEME_at_menu_tree()); without it, from the flat $main_menu as before.
 * Menu links set their icon with the 'data-icon' attribute (an icon name from
 * ai/tokens.md, Icons). Links that still carry a Font Awesome name ('data-fa')
 * are mapped by the pairs in ADTRUE_THEME_at_menu_icon() below (fa-* icon names are not
 * in migrate-map.json); add your menu's Font Awesome names there.
 * 'title' is escaped here; page.tpl.php escapes 'href' and 'icon'.
 */
function ADTRUE_THEME_preprocess_page(&$variables) {
  $menu = variable_get('adtrue_ui_menu', '');
  if ($menu !== '') {
    // menu_tree_all_data(), not menu_tree_page_data(): the latter loads children only along the active trail,
    // so sections and groups would change shape from page to page.
    $variables['adtrue_nav'] = ADTRUE_THEME_at_menu_tree(menu_tree_all_data($menu));
  }
  else {
    $items = array();
    foreach ($variables['main_menu'] as $link) {
      $items[] = array(
        'type' => 'item',
        'title' => check_plain($link['title']),
        'href' => url($link['href']),
        'icon' => ADTRUE_THEME_at_menu_icon($link),
        'current' => $link['href'] === current_path(),
        'count' => NULL,
      );
    }
    $variables['adtrue_nav'] = $items;
  }
  // adtrue_ui.js draws the tabledrag handle with the theme's sprite.
  drupal_add_js(array('adtrueUi' => array('sprite' => ADTRUE_THEME_at_sprite())), 'setting');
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
 * Sidebar entries from a menu tree (menu_tree_all_data()), up to three levels:
 *   - a top-level link with children is a section heading (at-sidebar__section) followed by its children;
 *   - a second-level link with children is a group (at-sidebar__group, open when it holds the current page)
 *     whose children are subitems (at-sidebar__subitem); a group's own path is not a link, so repeat it as
 *     its first child ("All media");
 *   - other links are items (at-sidebar__item), with a count from hook_adtrue_ui_menu_count($link) when a
 *     module returns one (an int; NULL for none).
 * Hidden links are left out. One link is current: see ADTRUE_THEME_at_menu_active().
 */
function ADTRUE_THEME_at_menu_tree($tree) {
  $active = ADTRUE_THEME_at_menu_active($tree);
  $nav = array();
  foreach (ADTRUE_THEME_at_menu_visible($tree) as $branch) {
    $below = ADTRUE_THEME_at_menu_visible($branch['below']);
    if ($below) {
      $nav[] = array('type' => 'section', 'title' => check_plain($branch['link']['title']));
      foreach ($below as $child) {
        $nav[] = ADTRUE_THEME_at_menu_entry($child, $active);
      }
    }
    elseif ($branch['link']['href'] !== '<nolink>') {
      $nav[] = ADTRUE_THEME_at_menu_entry($branch, $active);
    }
  }
  return $nav;
}

/**
 * The visible branches of a tree level (hidden links left out).
 */
function ADTRUE_THEME_at_menu_visible($branches) {
  $out = array();
  foreach ((array) $branches as $branch) {
    if (empty($branch['link']['hidden'])) {
      $out[] = $branch;
    }
  }
  return $out;
}

/**
 * One item or group of the sidebar.
 */
function ADTRUE_THEME_at_menu_entry($branch, $active) {
  $link = $branch['link'];
  $options = isset($link['options']) ? $link['options'] : array();
  $entry = array(
    'type' => 'item',
    'title' => check_plain($link['title']),
    'href' => ADTRUE_THEME_at_menu_href($link),
    'icon' => ADTRUE_THEME_at_menu_icon(array('attributes' => isset($options['attributes']) ? $options['attributes'] : array())),
    'current' => $link['mlid'] === $active,
    'count' => NULL,
  );
  $counts = module_invoke_all('adtrue_ui_menu_count', $link);
  if ($counts) {
    $entry['count'] = (int) reset($counts);
  }
  $below = ADTRUE_THEME_at_menu_visible($branch['below']);
  if ($below) {
    $entry['type'] = 'group';
    $entry['open'] = FALSE;
    $entry['children'] = array();
    foreach ($below as $child) {
      $current = $child['link']['mlid'] === $active;
      $entry['open'] = $entry['open'] || $current;
      $entry['children'][] = array('title' => check_plain($child['link']['title']), 'href' => ADTRUE_THEME_at_menu_href($child['link']), 'current' => $current);
    }
  }
  return $entry;
}

/**
 * URL of a menu link, with the query of its options (?type=video).
 */
function ADTRUE_THEME_at_menu_href($link) {
  $query = isset($link['options']['query']) ? $link['options']['query'] : array();
  return url($link['href'], array('query' => $query));
}

/**
 * The mlid of the current link, one at most:
 *   - a link to the current path whose query is part of the current query wins, the one with the most
 *     matching keys first (media?type=video stays current on media?type=video&page=2&sort=asc, and
 *     beats the query-less media link);
 *   - else, on a page below a link's path (media/123 under media), the link with the longest path
 *     and no query.
 */
function ADTRUE_THEME_at_menu_active($tree) {
  $query = drupal_get_query_parameters();
  $path = current_path();
  $best = NULL;
  $score = -1;
  $stack = (array) $tree;
  while ($stack) {
    $branch = array_shift($stack);
    $link = $branch['link'];
    if (!empty($branch['below'])) {
      $stack = array_merge($stack, (array) $branch['below']);
    }
    if (!empty($link['hidden']) || $link['href'] === '<nolink>') {
      continue;
    }
    $own = isset($link['options']['query']) ? (array) $link['options']['query'] : array();
    $here = $link['href'] === '<front>' ? drupal_is_front_page() : $link['href'] === $path;
    if ($here && array_intersect_assoc($own, $query) == $own) {
      $s = 100000 + count($own);
    }
    elseif (!$own && $link['href'] !== '<front>' && strpos($path, $link['href'] . '/') === 0) {
      $s = strlen($link['href']);
    }
    else {
      continue;
    }
    // Ties go to the deeper link (the tree is walked level by level): a group's own path is repeated as its
    // first child ("All media"), which is the link that is shown.
    if ($s >= $score) {
      $score = $s;
      $best = $link['mlid'];
    }
  }
  return $best;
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
  return '<nav class="at-breadcrumb" aria-label="' . check_plain(t('You are here')) . '"><ol class="at-breadcrumb__list">' . $items . '</ol></nav>';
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
