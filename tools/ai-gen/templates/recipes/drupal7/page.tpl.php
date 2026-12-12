<?php
/**
 * @file
 * AdTRUE UI app shell for Drupal 7 (navy sidebar, topbar, main content).
 * Needs ADTRUE_THEME_preprocess_page() from template.php ($adtrue_nav, $adtrue_sprite)
 * and its breadcrumb / menu_local_task(s) / menu_local_action functions ($breadcrumb, $tabs, $action_links).
 * Regions: header (topbar), highlighted, help, content, sidebar_first, sidebar_second, footer.
 */
$adtrue_site = check_plain(strip_tags($site_name));
?>
<?php /* at-root (body text and links use AdTRUE tokens) belongs on <body> in html.tpl.php; while other pages still use Tabler, keep it here on the shell. */ ?>
<div class="at-shell at-root" data-at-shell>
  <a class="at-skip-link" href="#content"><?php print t('Skip to content'); ?></a>
  <div class="at-shell__sidebar">
    <aside class="at-sidebar" id="at-nav" aria-label="<?php print check_plain(t('Main navigation')); ?>">
      <?php if ($logo): ?><div class="at-sidebar__brand"><img class="at-sidebar__logo" src="<?php print check_plain($logo); ?>" alt="<?php print $adtrue_site; ?>"></div><?php endif; ?>
      <nav class="at-sidebar__nav" aria-label="<?php print check_plain(t('Menu')); ?>">
        <?php foreach ($adtrue_nav as $item): ?>
          <?php if ($item['type'] === 'section'): ?>
          <p class="at-sidebar__section"><?php print $item['title']; ?></p>
          <?php elseif ($item['type'] === 'group'): ?>
          <details class="at-sidebar__group"<?php print $item['open'] ? ' open' : ''; ?>>
            <summary class="at-sidebar__item"><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="<?php print check_plain($adtrue_sprite); ?>#at-icon-<?php print check_plain($item['icon']); ?>"/></svg><span class="at-sidebar__label"><?php print $item['title']; ?></span><?php if ($item['count'] !== NULL): ?><span class="at-sidebar__count"><?php print (int) $item['count']; ?></span><?php endif; ?><svg class="at-icon at-sidebar__chevron" width="16" height="16" aria-hidden="true" focusable="false"><use href="<?php print check_plain($adtrue_sprite); ?>#at-icon-chevron-down"/></svg></summary>
            <ul class="at-sidebar__sub">
              <?php foreach ($item['children'] as $sub): ?>
              <li><a class="at-sidebar__subitem" href="<?php print check_plain($sub['href']); ?>"<?php print $sub['current'] ? ' aria-current="page"' : ''; ?>><?php print $sub['title']; ?></a></li>
              <?php endforeach; ?>
            </ul>
          </details>
          <?php else: ?>
          <a class="at-sidebar__item" href="<?php print check_plain($item['href']); ?>"<?php print $item['current'] ? ' aria-current="page"' : ''; ?>><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="<?php print check_plain($adtrue_sprite); ?>#at-icon-<?php print check_plain($item['icon']); ?>"/></svg><span class="at-sidebar__label"><?php print $item['title']; ?></span><?php if ($item['count'] !== NULL): ?><span class="at-sidebar__count"><?php print (int) $item['count']; ?></span><?php endif; ?></a>
          <?php endif; ?>
        <?php endforeach; ?>
      </nav>
      <a class="at-sidebar__close" href="#"><?php print t('Close menu'); ?></a>
    </aside>
  </div>
  <div class="at-shell__topbar">
    <header class="at-topbar">
      <a class="at-topbar__menu" href="#at-nav" aria-label="<?php print check_plain(t('Open menu')); ?>"><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="<?php print check_plain($adtrue_sprite); ?>#at-icon-menu-2"/></svg></a>
      <span class="at-topbar__title"><?php print $adtrue_site; ?></span>
      <span class="at-topbar__spacer"></span>
      <?php print render($page['header']); ?>
    </header>
  </div>
  <main class="at-shell__main" id="content">
    <?php /* The page head (breadcrumb, messages, header, tabs) in one stack: components have no outer margin. */ ?>
    <div class="at-stack">
      <?php print $breadcrumb; ?>
      <?php print render($page['highlighted']); ?>
      <?php if ($messages): ?><div class="at-stack"><?php print $messages; ?></div><?php endif; ?>
      <div class="at-page-header">
        <div class="at-page-header__main">
          <?php print render($title_prefix); ?>
          <?php if ($title): ?><h1 class="at-page-header__title"><?php print $title; ?></h1><?php endif; ?>
          <?php print render($title_suffix); ?>
        </div>
        <?php if ($action_links): ?><div class="at-page-header__actions"><?php print render($action_links); ?></div><?php endif; ?>
      </div>
      <?php print render($tabs); ?>
    </div>
    <?php print render($page['help']); ?>
    <?php print render($page['content']); ?>
    <?php if ($page['sidebar_first']): ?><aside aria-label="<?php print check_plain(t('First sidebar')); ?>"><?php print render($page['sidebar_first']); ?></aside><?php endif; ?>
    <?php if ($page['sidebar_second']): ?><aside aria-label="<?php print check_plain(t('Second sidebar')); ?>"><?php print render($page['sidebar_second']); ?></aside><?php endif; ?>
    <?php if ($page['footer']): ?><footer><?php print render($page['footer']); ?></footer><?php endif; ?>
  </main>
</div>
