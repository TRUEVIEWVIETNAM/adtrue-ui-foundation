<?php
/**
 * Renders a converted "demo" theme for grading. Args: <theme dir> <page|list|form>.
 */
require __DIR__ . '/../../tools/ai-gen/test/drupal7/stub.php';
$GLOBALS['adtrue_stub']['theme'] = 'demo';
$GLOBALS['theme'] = 'demo';
$dir = rtrim($argv[1], '/');
$what = $argv[2];
require $dir . '/template.php';

if ($what === 'form') {
  $state = array();
  $form = demo_screen_edit_form(array(), $state);
  $GLOBALS['adtrue_stub']['errors']['name'] = 'Tên màn hình là bắt buộc.';
  print stub_render_form($form, 'screen_edit_form');
}
elseif ($what === 'list') {
  $screens = array(
    array('id' => 1, 'name' => 'Vincom Bà Triệu · LED 01', 'region' => 'Hà Nội', 'online' => FALSE, 'plays' => 0),
    array('id' => 2, 'name' => 'Royal City · LCD 04', 'region' => 'Hà Nội', 'online' => TRUE, 'plays' => 2310),
  );
  $page_no = 2;
  $page_count = 8;
  $vars = array();
  if (function_exists('demo_preprocess')) demo_preprocess($vars, 'screen_list');
  extract($vars);
  include $dir . '/templates/screen-list.tpl.php';
}
else {
  $variables = array(
    'main_menu' => array(
      array('title' => 'Tổng quan', 'href' => 'dashboard', 'attributes' => array('data-icon' => 'layout-dashboard', 'data-fa' => 'home')),
      array('title' => 'Màn hình', 'href' => 'screens', 'attributes' => array('data-icon' => 'device-desktop', 'data-fa' => 'desktop')),
    ),
  );
  if (function_exists('demo_preprocess')) demo_preprocess($variables, 'page');
  if (function_exists('demo_preprocess_page')) demo_preprocess_page($variables);
  $GLOBALS['adtrue_stub']['messages'] = array('status' => array('Đã lưu màn hình.'));
  $variables += array(
    'logo' => '/sites/all/themes/demo/logo.png',
    'site_name' => 'Công ty ATT Việt Nam',
    'title' => 'Màn hình',
    'messages' => theme('status_messages', array('display' => NULL)),
    'page' => array('content' => array('#markup' => '<p>Nội dung trang.</p>')),
  );
  extract($variables);
  include $dir . '/page.tpl.php';
}
