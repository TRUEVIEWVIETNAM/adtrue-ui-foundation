<?php
/**
 * Renders the theme functions added for Cloud feedback batch 2, group F.
 * Arg 1: form | form-off | table | table-off | pager | menu | menu-flat
 * menu: arg 2 is the current path (default media), arg 3 the current query string (default type=video).
 */
require __DIR__ . '/stub.php';
require __DIR__ . '/../../templates/recipes/drupal7/template.php';

$mode = isset($argv[1]) ? $argv[1] : 'form';

if ($mode === 'form' || $mode === 'form-off') {
  $form = array(
    'pass' => array('#type' => 'password', '#title' => 'Mật khẩu', '#required' => TRUE, '#description' => 'Ít nhất 8 ký tự.'),
    'media' => array('#type' => 'file', '#title' => 'File media', '#description' => 'MP4 hoặc PNG.'),
    'advanced' => array('#type' => 'fieldset', '#title' => 'Nâng cao <img src=x onerror=alert(1)>', '#collapsible' => TRUE, '#collapsed' => TRUE, '#description' => 'Chỉ cho quản trị.', '#attributes' => array('class' => array('my-adv')),
      'code' => array('#type' => 'textfield', '#title' => 'Mã nội bộ')),
    'open' => array('#type' => 'fieldset', '#title' => 'Lịch', '#collapsible' => TRUE,
      'from' => array('#type' => 'textfield', '#title' => 'Từ ngày')),
    'wrap' => array('#type' => 'container', '#attributes' => array('class' => array('my-wrap')),
      'inside' => array('#type' => 'textfield', '#title' => 'Trong container')),
    'actions' => array('#type' => 'actions',
      'submit' => array('#type' => 'submit', '#value' => 'Lưu'),
      'cancel' => array('#type' => 'submit', '#value' => 'Huỷ', '#adtrue_variant' => 'secondary')),
  );
  if ($mode === 'form') $form['#adtrue_ui'] = TRUE;
  print stub_render_form($form, 'account_form');
  exit;
}

if ($mode === 'table' || $mode === 'table-off') {
  $GLOBALS['adtrue_stub']['query'] = array('status' => 'online', 'order' => 'Tên', 'sort' => 'asc');
  $vars = array(
    'header' => array(array('data' => 'Tên', 'field' => 'name'), '<span>Trạng thái &amp; lỗi</span>', array('data' => 'Lượt phát', 'field' => 'plays')),
    'rows' => array(
      array('data' => array('LED 01', 'Online', array('data' => '1.204', 'class' => array('num'))), 'class' => array('draggable')),
      array(l('LCD 02', 'screens/2'), 'Offline', '0'),
      array(array('data' => 'Kiosk 03', 'header' => TRUE), 'Online', array('data' => array('#markup' => '<span data-test="render-array">87</span>'))),
    ),
    'caption' => 'Danh sách màn hình',
    'attributes' => array('id' => 'screens-table'),
    'empty' => '',
  );
  if ($mode === 'table') $vars['adtrue_ui'] = TRUE;
  print theme('table', $vars);
  print theme('table', array('header' => array('Tên', 'Trạng thái'), 'rows' => array(), 'empty' => 'Chưa có màn hình.', 'adtrue_ui' => TRUE, 'caption' => 'Trống'));
  exit;
}

if ($mode === 'pager') {
  $GLOBALS['adtrue_stub']['path'] = 'screens';
  $GLOBALS['adtrue_stub']['query'] = array('status' => 'online', 'page' => '4');
  $GLOBALS['pager_page_array'] = array(isset($argv[2]) ? (int) $argv[2] : 4);
  $GLOBALS['pager_total'] = array(12);
  print theme('pager', array('adtrue_ui' => TRUE, 'quantity' => 5));
  // Second pager on the page, first page of 1: nothing to print.
  $GLOBALS['pager_page_array'][1] = 0;
  $GLOBALS['pager_total'][1] = 1;
  print '<div data-test="single">' . theme('pager', array('adtrue_ui' => TRUE, 'element' => 1)) . '</div>';
  exit;
}

if ($mode === 'menu' || $mode === 'menu-flat') {
  $link = function ($title, $href, $extra = array()) {
    return $extra + array('title' => $title, 'href' => $href, 'hidden' => 0, 'options' => array(), 'mlid' => crc32($title));
  };
  $GLOBALS['adtrue_stub']['menu_tree']['menu-adtrue-main'] = array(
    array('link' => $link('Tổng quan', '<front>', array('options' => array('attributes' => array('data-icon' => 'layout-dashboard')))), 'below' => array()),
    array('link' => $link('Nội dung', '<nolink>'), 'below' => array(
      array('link' => $link('Thư viện media', 'media', array('options' => array('attributes' => array('data-icon' => 'photo-video')))), 'below' => array(
        array('link' => $link('Tất cả', 'media'), 'below' => array()),
        array('link' => $link('Video', 'media', array('options' => array('query' => array('type' => 'video')))), 'below' => array()),
        array('link' => $link('Ảnh', 'media', array('options' => array('query' => array('type' => 'image')))), 'below' => array()),
      )),
      array('link' => $link('Playlists <b>', 'playlists', array('options' => array('attributes' => array('data-icon' => 'playlist')))), 'below' => array()),
      array('link' => $link('Ẩn', 'hidden', array('hidden' => 1)), 'below' => array()),
    )),
    array('link' => $link('Thiết bị', '<nolink>'), 'below' => array(
      array('link' => $link('Màn hình', 'screens', array('options' => array('attributes' => array('data-icon' => 'device-desktop')))), 'below' => array()),
    )),
  );
  $GLOBALS['adtrue_stub']['path'] = isset($argv[2]) ? $argv[2] : 'media';
  parse_str(isset($argv[3]) ? $argv[3] : 'type=video', $query);
  $GLOBALS['adtrue_stub']['query'] = $query;
  /** A project's count hook. */
  function screens_adtrue_ui_menu_count($link) {
    if ($link['title'] === 'Thư viện media') return 3;
    return $link['href'] === 'playlists' ? 12 : NULL;
  }
  $GLOBALS['adtrue_stub']['hooks']['adtrue_ui_menu_count'] = array('screens_adtrue_ui_menu_count');
  if ($mode === 'menu') $GLOBALS['adtrue_stub']['variables']['adtrue_ui_menu'] = 'menu-adtrue-main';
  $variables = array('main_menu' => array(array('title' => 'Phẳng', 'href' => 'flat', 'attributes' => array('data-icon' => 'layout-dashboard'))));
  ADTRUE_THEME_preprocess($variables, 'page');
  $variables += array('logo' => '', 'site_name' => 'ATT', 'title' => 'Media', 'messages' => '', 'breadcrumb' => '', 'tabs' => array(), 'action_links' => array(), 'title_prefix' => array(), 'title_suffix' => array(),
    'page' => array('header' => array(), 'help' => array(), 'highlighted' => array(), 'content' => array('#markup' => '<p>Nội dung.</p>'), 'sidebar_first' => array(), 'sidebar_second' => array(), 'footer' => array()));
  ADTRUE_THEME_preprocess_page($variables);
  extract($variables);
  include __DIR__ . '/../../templates/recipes/drupal7/page.tpl.php';
  exit;
}
