<?php
/**
 * @file
 * Screen list page content (AdTRUE UI).
 *
 * Variables: $screens, $filters (search, status), $pager (page, pages, base), $adtrue_sprite.
 */
$sprite = $adtrue_sprite;
$icon = function ($name) use ($sprite) {
  return '<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="' . check_plain($sprite) . '#at-icon-' . $name . '"/></svg>';
};
// Paging links keep the current filters.
$query = array();
if ($filters['search'] !== '') $query['search'] = $filters['search'];
if ($filters['status'] !== '') $query['status'] = $filters['status'];
$pager_query = http_build_query($query);
$page_url = function ($n) use ($pager, $pager_query) {
  return check_plain($pager['base'] . '?' . ($pager_query !== '' ? $pager_query . '&' : '') . 'page=' . $n);
};
$online = 0;
foreach ($screens as $s) if ($s['status'] === 'online') $online++;
$statuses = array('' => 'Tất cả', 'online' => 'Online', 'offline' => 'Offline');
?>
<div class="at-page-header">
  <div class="at-page-header__main">
    <h1 class="at-page-header__title">Màn hình</h1>
    <p class="at-page-header__description"><?php print count($screens); ?> màn hình · <?php print $online; ?> đang online</p>
  </div>
  <div class="at-page-header__actions"><a class="at-btn at-btn--filled" href="/screens/add"><?php print $icon('plus'); ?><span class="at-btn__label">Thêm màn hình</span></a></div>
</div>
<div class="at-stack at-stack--gap-4">
  <form class="at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3" method="get" action="/screens" role="search" aria-label="Lọc màn hình">
    <div class="at-field">
      <label class="at-field__label" for="f-search">Tìm</label>
      <div class="at-field__control"><input class="at-input" type="search" id="f-search" name="search" value="<?php print check_plain($filters['search']); ?>" placeholder="Tên màn hình…"></div>
    </div>
    <div class="at-field">
      <label class="at-field__label" for="f-status">Trạng thái</label>
      <div class="at-field__control"><div class="at-select"><select class="at-select__control" id="f-status" name="status">
        <?php foreach ($statuses as $value => $label): ?>
          <option value="<?php print $value; ?>"<?php print $filters['status'] === $value ? ' selected' : ''; ?>><?php print $label; ?></option>
        <?php endforeach; ?>
      </select></div></div>
    </div>
    <button class="at-btn" type="submit">Lọc</button>
  </form>
<?php if (!$screens): ?>
  <div class="at-empty"><svg class="at-icon" width="40" height="40" aria-hidden="true" focusable="false"><use href="<?php print check_plain($sprite); ?>#at-icon-device-desktop"/></svg><p class="at-empty__title">Không tìm thấy màn hình</p><p class="at-empty__text">Thử đổi từ khoá hoặc bỏ bớt bộ lọc.</p><div class="at-empty__actions"><a class="at-btn" href="/screens">Bỏ bộ lọc</a></div></div>
<?php else: ?>
  <div class="at-table-wrap" data-at-table>
    <table class="at-table">
      <caption class="at-sr-only">Danh sách màn hình</caption>
      <thead><tr><th scope="col">Màn hình</th><th scope="col">Vị trí</th><th scope="col">Trạng thái</th><th scope="col">Cập nhật</th><th scope="col" class="at-table__actions"><span class="at-sr-only">Thao tác</span></th></tr></thead>
      <tbody>
        <?php foreach ($screens as $screen): ?>
          <tr id="screen-<?php print (int) $screen['id']; ?>">
            <td data-label="Màn hình"><a href="/screens/<?php print (int) $screen['id']; ?>"><?php print check_plain($screen['name']); ?></a></td>
            <td data-label="Vị trí"><?php print check_plain($screen['location']); ?></td>
            <td data-label="Trạng thái"><span class="at-status <?php print $screen['status'] === 'online' ? 'at-status--success' : 'at-status--danger'; ?>"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text"><?php print $screen['status'] === 'online' ? 'Online' : 'Offline'; ?></span></span></td>
            <td data-label="Cập nhật"><?php print check_plain($screen['updated']); ?></td>
            <td class="at-table__actions" data-label="Thao tác"><a class="at-icon-btn at-icon-btn--sm" href="/screens/<?php print (int) $screen['id']; ?>/edit" aria-label="Sửa <?php print check_plain($screen['name']); ?>"><?php print $icon('pencil'); ?></a></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <nav class="at-pagination" aria-label="Phân trang">
    <?php if ($pager['page'] > 1): ?><a class="at-pagination__prev" href="<?php print $page_url($pager['page'] - 1); ?>" aria-label="Trang trước"><?php print $icon('chevron-left'); ?></a><?php endif; ?>
    <ol class="at-pagination__list">
      <?php for ($n = 1; $n <= $pager['pages']; $n++): ?>
        <li><a class="at-pagination__page" href="<?php print $page_url($n); ?>"<?php print $n === $pager['page'] ? ' aria-current="page"' : ''; ?>><?php print $n; ?></a></li>
      <?php endfor; ?>
    </ol>
    <span class="at-pagination__summary" data-at-longtext>Trang <?php print $pager['page']; ?> / <?php print $pager['pages']; ?></span>
    <?php if ($pager['page'] < $pager['pages']): ?><a class="at-pagination__next" href="<?php print $page_url($pager['page'] + 1); ?>" aria-label="Trang sau"><?php print $icon('chevron-right'); ?></a><?php endif; ?>
  </nav>
<?php endif; ?>
</div>
