<?php
/**
 * @file
 * Screen list page content. TODO: build it (see TASK.md).
 *
 * Variables:
 * - $screens: array of screens, each array('id' => int, 'name' => string, 'location' => string,
 *   'status' => 'online'|'offline', 'updated' => string (already formatted, e.g. '30/11/2026 09:12')).
 * - $filters: array('search' => string, 'status' => '' | 'online' | 'offline'): the current filter values (from the query string).
 * - $pager: array('page' => int (1-based), 'pages' => int, 'base' => '/screens').
 * - $adtrue_sprite: URL of the AdTRUE icon sprite.
 */
