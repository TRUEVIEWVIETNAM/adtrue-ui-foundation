<?php
/**
 * @file
 * AdTRUE UI app shell for Drupal 7 (navy sidebar, topbar, main content).
 * Needs ADTRUE_THEME_preprocess_page() from template.php ($adtrue_menu, $adtrue_sprite).
 */
?>
<div class="at-shell" data-at-shell>
  <div class="at-shell__sidebar">
    <aside class="at-sidebar" id="at-nav" aria-label="<?php print t('Main navigation'); ?>">
      <div class="at-sidebar__brand"><img class="at-sidebar__logo" src="<?php print $logo; ?>" alt="<?php print $site_name; ?>"></div>
      <nav class="at-sidebar__nav" aria-label="<?php print t('Menu'); ?>">
        <?php foreach ($adtrue_menu as $item): ?>
          <a class="at-sidebar__item" href="<?php print $item['href']; ?>"<?php print $item['current'] ? ' aria-current="page"' : ''; ?>><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="<?php print $adtrue_sprite; ?>#at-icon-<?php print $item['icon']; ?>"/></svg><span class="at-sidebar__label"><?php print $item['title']; ?></span></a>
        <?php endforeach; ?>
      </nav>
      <a class="at-sidebar__close" href="#"><?php print t('Close menu'); ?></a>
    </aside>
  </div>
  <div class="at-shell__topbar">
    <header class="at-topbar">
      <a class="at-topbar__menu" href="#at-nav" aria-label="<?php print t('Open menu'); ?>"><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="<?php print $adtrue_sprite; ?>#at-icon-menu-2"/></svg></a>
      <span class="at-topbar__title"><?php print $site_name; ?></span>
      <span class="at-topbar__spacer"></span>
    </header>
  </div>
  <main class="at-shell__main" id="content">
    <?php print $messages; ?>
    <?php if ($title): ?>
    <div class="at-page-header">
      <div class="at-page-header__main"><h1 class="at-page-header__title"><?php print $title; ?></h1></div>
    </div>
    <?php endif; /* Pages whose content prints its own header (count, actions) set $title = ''. */ ?>
    <?php print render($page['content']); ?>
  </main>
</div>
