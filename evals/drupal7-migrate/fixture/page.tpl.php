<?php
/**
 * @file
 * Page template of the "demo" theme (Tabler), modelled on AdTRUE Cloud's adtrue_tabler.
 */
?>
<div class="page">
  <aside class="navbar navbar-vertical navbar-expand-lg" data-bs-theme="dark">
    <div class="container-fluid">
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#sidebar-menu"><span class="navbar-toggler-icon"></span></button>
      <h1 class="navbar-brand"><a href="/"><img class="navbar-brand-image" src="<?php print $logo; ?>" alt="<?php print $site_name; ?>"></a></h1>
      <div class="collapse navbar-collapse" id="sidebar-menu">
        <ul class="navbar-nav">
          <?php foreach ($main_menu as $link): ?>
            <li class="nav-item<?php print $link['href'] === current_path() ? ' active' : ''; ?>">
              <a class="nav-link" href="<?php print url($link['href']); ?>"><span class="nav-link-icon"><i class="fa fa-<?php print $link['attributes']['data-fa']; ?>"></i></span><span class="nav-link-title"><?php print check_plain($link['title']); ?></span></a>
            </li>
          <?php endforeach; ?>
        </ul>
      </div>
    </div>
  </aside>
  <div class="page-wrapper">
    <div class="page-header d-print-none">
      <div class="container-xl">
        <div class="row g-2 align-items-center">
          <div class="col"><h2 class="page-title"><?php print $title; ?></h2></div>
        </div>
      </div>
    </div>
    <div class="page-body">
      <div class="container-xl">
        <?php print $messages; ?>
        <?php print render($page['content']); ?>
      </div>
    </div>
  </div>
</div>
