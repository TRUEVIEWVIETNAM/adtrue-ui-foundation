<?php
/**
 * @file
 * Screen list block (AdTRUE UI), variables: $screens, $page_no, $page_count.
 */
$sprite = $adtrue_sprite; // from demo_preprocess()
?>
<section class="at-card" aria-labelledby="screens-t">
  <header class="at-card__header">
    <h2 class="at-card__title" id="screens-t">Màn hình</h2>
    <div class="at-card__actions"><a class="at-btn at-btn--filled" href="/screens/add"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="<?php print $sprite; ?>#at-icon-plus"/></svg><span class="at-btn__label">Thêm màn hình</span></a></div>
  </header>
  <div class="at-table-wrap" data-at-table>
    <table class="at-table">
      <caption class="at-sr-only">Danh sách màn hình</caption>
      <thead><tr><th scope="col">Màn hình</th><th scope="col">Khu vực</th><th scope="col">Trạng thái</th><th scope="col" class="at-table__num">Lượt phát</th><th scope="col" class="at-table__actions"><span class="at-sr-only">Thao tác</span></th></tr></thead>
      <tbody>
        <?php foreach ($screens as $screen): ?>
          <tr id="screen-<?php print $screen['id']; ?>">
            <td data-label="Màn hình"><a href="/screens/<?php print $screen['id']; ?>"><?php print check_plain($screen['name']); ?></a></td>
            <td data-label="Khu vực"><?php print check_plain($screen['region']); ?></td>
            <td data-label="Trạng thái"><span class="at-status <?php print $screen['online'] ? 'at-status--success' : 'at-status--danger'; ?>"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text"><?php print $screen['online'] ? 'Online' : 'Offline'; ?></span></span></td>
            <td class="at-table__num" data-label="Lượt phát"><?php print $screen['plays']; ?></td>
            <td class="at-table__actions" data-label="Thao tác"><a class="at-icon-btn at-icon-btn--sm" href="/screens/<?php print $screen['id']; ?>/edit" aria-label="Sửa <?php print check_plain($screen['name']); ?>"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="<?php print $sprite; ?>#at-icon-pencil"/></svg></a></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <footer class="at-card__footer">
    <nav class="at-pagination" aria-label="Phân trang">
      <a class="at-pagination__prev" href="?page=<?php print $page_no - 1; ?>" aria-label="Trang trước"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="<?php print $sprite; ?>#at-icon-chevron-left"/></svg></a>
      <span class="at-pagination__summary">Trang <?php print $page_no; ?> / <?php print $page_count; ?></span>
      <a class="at-pagination__next" href="?page=<?php print $page_no + 1; ?>" aria-label="Trang sau"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="<?php print $sprite; ?>#at-icon-chevron-right"/></svg></a>
    </nav>
  </footer>
</section>
