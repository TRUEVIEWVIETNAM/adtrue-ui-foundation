<?php
/**
 * Renders templates/screen-list.tpl.php of a "demo" theme for grading. Args: <theme dir> <list|empty|first>.
 */
require __DIR__ . '/../../tools/ai-gen/test/drupal7/stub.php';
$GLOBALS['adtrue_stub']['theme'] = 'demo';
$GLOBALS['theme'] = 'demo';
$dir = rtrim($argv[1], '/');
$what = $argv[2];
require $dir . '/template.php';

$names = array('Vincom Bà Triệu · LED 01', 'Royal City · LCD 04', 'Times City · LED 02', 'Aeon Long Biên · LCD 01');
$rows = array();
for ($i = 1; $i <= 12; $i++) {
  $rows[] = array('id' => 100 + $i, 'name' => $names[$i % 4] . ' #' . $i, 'location' => $i % 2 ? 'Hà Nội' : 'TP. Hồ Chí Minh', 'status' => 'online', 'updated' => '30/11/2026 0' . ($i % 10) . ':12');
}
$states = array(
  'list' => array('screens' => $rows, 'filters' => array('search' => 'LED', 'status' => 'online'), 'pager' => array('page' => 2, 'pages' => 5, 'base' => '/screens')),
  'empty' => array('screens' => array(), 'filters' => array('search' => 'zzz', 'status' => ''), 'pager' => array('page' => 1, 'pages' => 1, 'base' => '/screens')),
  'first' => array('screens' => array_slice($rows, 0, 3), 'filters' => array('search' => '', 'status' => ''), 'pager' => array('page' => 1, 'pages' => 1, 'base' => '/screens')),
);
$vars = $states[$what];
if (isset($vars['screens'][1])) $vars['screens'][1]['status'] = $what === 'list' ? 'online' : 'offline';
if (function_exists('demo_preprocess')) demo_preprocess($vars, 'screen_list');
extract($vars);
print '<main>';
include $dir . '/templates/screen-list.tpl.php';
print '</main>';
