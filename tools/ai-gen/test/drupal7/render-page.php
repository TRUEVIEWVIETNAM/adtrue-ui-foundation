<?php
/**
 * Renders the sample page.tpl.php with typical Drupal 7 page variables.
 * Arg 1 'full': tabs, action links, breadcrumb, title prefix/suffix, help / highlighted / sidebar / footer
 * regions, and unsafe logo / site name / menu values.
 */
require __DIR__ . '/stub.php';
require __DIR__ . '/../../templates/recipes/drupal7/template.php';

$full = isset($argv[1]) && $argv[1] === 'full';
$variables = array(
  'main_menu' => array(
    array('title' => 'Tổng quan', 'href' => 'dashboard', 'attributes' => array('data-icon' => 'layout-dashboard')),
    array('title' => 'Màn hình', 'href' => 'screens', 'attributes' => array('data-icon' => 'device-desktop')),
    array('title' => 'Playlists', 'href' => 'playlists', 'attributes' => array('data-icon' => 'playlist')),
  ),
);
if ($full) {
  $variables['main_menu'][] = array('title' => 'Lạ', 'href' => 'odd"><script>x()</script>', 'attributes' => array('data-icon' => 'x"><script>y()</script>'));
}
ADTRUE_THEME_preprocess($variables, 'page');
$GLOBALS['adtrue_stub']['messages'] = array('status' => array('Đã lưu màn hình.'));
// template_preprocess_page() defines every region, empty when it holds no block.
$regions = array('header' => array(), 'help' => array(), 'highlighted' => array(), 'content' => array('#markup' => '<p>Nội dung trang.</p>'), 'sidebar_first' => array(), 'sidebar_second' => array(), 'footer' => array());
$variables += array(
  'logo' => '/sites/all/themes/demo/adtrue-ui/brand/logo.png',
  'site_name' => 'Công ty ATT Việt Nam',
  'title' => 'Màn hình',
  'messages' => theme('status_messages', array('display' => NULL)),
  'breadcrumb' => '',
  'tabs' => array(),
  'action_links' => array(),
  'title_prefix' => array(),
  'title_suffix' => array(),
  'page' => $regions,
);
if ($full) {
  $variables['logo'] = '/logo.png" onerror="alert(1)';
  $variables['site_name'] = 'ATT "Việt Nam" <script>alert(2)</script>';
  $variables['breadcrumb'] = theme('breadcrumb', array('breadcrumb' => array(l('Trang chủ', '<front>'), l('Thiết bị', 'devices'))));
  $variables['tabs'] = array(
    '#theme' => 'menu_local_tasks',
    '#primary' => array(
      array('#theme' => 'menu_local_task', '#link' => array('title' => 'Xem', 'href' => 'screens/1', 'localized_options' => array()), '#active' => TRUE),
      array('#theme' => 'menu_local_task', '#link' => array('title' => 'Sửa', 'href' => 'screens/1/edit', 'localized_options' => array())),
    ),
    '#secondary' => array(),
  );
  $variables['action_links'] = array(
    array('#theme' => 'menu_local_action', '#link' => array('title' => 'Thêm màn hình', 'href' => 'screens/add', 'localized_options' => array())),
    array('#theme' => 'menu_local_action', '#link' => array('title' => 'Xuất báo cáo', 'href' => 'screens/export', 'localized_options' => array())),
  );
  if (in_array('weight', $argv, TRUE)) {
    // drupal_render() orders children by #weight: "Xuất báo cáo" comes first.
    $variables['action_links'][1]['#weight'] = -10;
  }
  if (in_array('secondary', $argv, TRUE)) {
    $variables['action_links'][0]['#adtrue_secondary'] = TRUE;
  }
  $variables['title_prefix'] = array('#markup' => '<span data-test="title-prefix"></span>');
  $variables['title_suffix'] = array('#markup' => '<span data-test="title-suffix"></span>');
  $variables['page']['sidebar_first'] = array('#markup' => '<p data-test="sidebar-first">Cột 1.</p>');
  $variables['page']['help'] = array('#markup' => '<p data-test="help">Trợ giúp.</p>');
  $variables['page']['highlighted'] = array('#markup' => '<p data-test="highlighted">Nổi bật.</p>');
  $variables['page']['header'] = array('#markup' => '<span class="at-badge at-badge--info" data-test="header">Đầu trang</span>');
  $variables['page']['sidebar_second'] = array('#markup' => '<p data-test="sidebar-second">Cột 2.</p>');
  $variables['page']['footer'] = array('#markup' => '<p data-test="footer">Chân trang.</p>');
  if (in_array('block', $argv, TRUE)) {
    // A block that prints a local action of its own, rendered before page.tpl.php.
    $variables['page']['sidebar_first'] = array('#markup' => '<p data-test="sidebar-first">' . theme('menu_local_action', array('element' => array('#link' => array('title' => 'Trong block', 'href' => 'block/add', 'localized_options' => array())))) . '</p>');
  }
}
// As in Drupal: template_preprocess_page() sets $action_links before the theme's preprocess function runs.
ADTRUE_THEME_preprocess_page($variables);
extract($variables);
include __DIR__ . '/../../templates/recipes/drupal7/page.tpl.php';
