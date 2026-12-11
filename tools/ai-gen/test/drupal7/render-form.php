<?php
/**
 * Renders the sample "screen edit" form.
 * Arg 1: property | variable | off (how the form opts in).
 * Further args: more (extra fields: checkboxes, autocomplete, prefix/suffix, hidden titles, group errors, XSS titles),
 *               basetheme (a base theme 'basetheme' with its own textfield function).
 */
require __DIR__ . '/stub.php';
require __DIR__ . '/../../templates/recipes/drupal7/template.php';

$mode = isset($argv[1]) ? $argv[1] : 'off';
$flags = array_slice($argv, 2);
$form = array(
  'name' => array('#type' => 'textfield', '#title' => 'Tên màn hình', '#required' => TRUE),
  'region' => array('#type' => 'select', '#title' => 'Khu vực', '#options' => array('hn' => 'Hà Nội', 'hcm' => 'TP.HCM', 'dn' => 'Đà Nẵng'), '#default_value' => 'hn'),
  'note' => array('#type' => 'textarea', '#title' => 'Ghi chú', '#description' => 'Hiện trên trang chi tiết.'),
  'active' => array('#type' => 'checkbox', '#title' => 'Đang hoạt động', '#default_value' => 1),
  'orientation' => array('#type' => 'radios', '#title' => 'Hướng màn hình', '#options' => array('landscape' => 'Ngang', 'portrait' => 'Dọc'), '#default_value' => 'landscape'),
  'submit' => array('#type' => 'submit', '#value' => 'Lưu'),
);
if (in_array('more', $flags, TRUE)) {
  $form['tags'] = array('#type' => 'checkboxes', '#title' => 'Nhãn', '#required' => TRUE, '#description' => 'Chọn ít nhất một.', '#options' => array('led' => 'LED', 'lcd' => 'LCD', 'xss' => '<img src=x onerror=alert(1)>Khác'), '#default_value' => array('led'));
  $form['city'] = array('#type' => 'textfield', '#title' => 'Thành phố', '#autocomplete_path' => 'api/city', '#attributes' => array('class' => array('my-own')));
  $form['price'] = array('#type' => 'textfield', '#title' => 'Giá', '#field_prefix' => '₫', '#field_suffix' => '/ngày');
  $form['secret'] = array('#type' => 'textfield', '#title' => 'Mã ẩn', '#title_display' => 'invisible');
  $form['bare'] = array('#type' => 'textfield', '#title' => 'Không nhãn', '#title_display' => 'none');
  $form['evil'] = array('#type' => 'textfield', '#title' => 'Tên <script>alert(1)</script><b onclick="x()">đậm</b>');
  $form['box'] = array('#type' => 'fieldset', '#title' => 'Nhóm <img src=x onerror=alert(2)>', 'inner' => array('#type' => 'textfield', '#title' => 'Trong nhóm'));
  $form['delete'] = array('#type' => 'submit', '#value' => 'Xoá', '#button_type' => 'danger');
  // Values documented before 1.0 still map to the new two axes.
  $form['legacy_primary'] = array('#type' => 'submit', '#value' => 'Cũ chính', '#adtrue_variant' => 'primary');
  $form['legacy_secondary'] = array('#type' => 'submit', '#value' => 'Cũ phụ', '#adtrue_variant' => 'secondary');
  $form['legacy_ghost'] = array('#type' => 'submit', '#value' => 'Cũ ghost', '#adtrue_variant' => 'ghost');
  $form['legacy_danger'] = array('#type' => 'submit', '#value' => 'Cũ xoá', '#adtrue_variant' => 'danger');
  $form['upload'] = array('#type' => 'submit', '#value' => 'Tải lên', '#adtrue_icon' => 'upload');
  $form['escaped'] = array('#type' => 'submit', '#value' => 'Lưu <b>');
  $GLOBALS['adtrue_stub']['errors']['orientation'] = 'Chọn hướng màn hình.';
  $GLOBALS['adtrue_stub']['errors']['tags'] = 'Chọn ít nhất một nhãn.';
  $GLOBALS['adtrue_stub']['errors']['active'] = 'Phải bật màn hình.';
}
if (in_array('basetheme', $flags, TRUE)) {
  /** A base theme's override, as $GLOBALS['base_theme_info'] lists it. */
  function basetheme_textfield($variables) {
    return '<input type="text" class="from-basetheme" name="' . $variables['element']['#name'] . '">';
  }
  $GLOBALS['base_theme_info'] = array((object) array('name' => 'basetheme'));
}
if ($mode === 'property') $form['#adtrue_ui'] = TRUE;
if ($mode === 'variable') $GLOBALS['adtrue_stub']['variables']['adtrue_ui_forms'] = array('screen_edit_form');
$GLOBALS['adtrue_stub']['errors']['name'] = 'Tên màn hình là bắt buộc.';
print stub_render_form($form, 'screen_edit_form');
