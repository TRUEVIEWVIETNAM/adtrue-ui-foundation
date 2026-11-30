<?php
/**
 * @file
 * Screen list block (Tabler card + table), variables: $screens, $page_no, $page_count.
 */
?>
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Màn hình</h3>
    <div class="ms-auto"><a class="btn btn-primary" href="/screens/add"><i class="fa fa-plus"></i> Thêm màn hình</a></div>
  </div>
  <div class="table-responsive">
    <table class="table table-vcenter card-table">
      <thead><tr><th>Màn hình</th><th>Khu vực</th><th>Trạng thái</th><th class="text-end">Lượt phát</th><th></th></tr></thead>
      <tbody>
        <?php foreach ($screens as $screen): ?>
          <tr>
            <td><a href="/screens/<?php print $screen['id']; ?>"><?php print check_plain($screen['name']); ?></a></td>
            <td class="text-secondary"><?php print check_plain($screen['region']); ?></td>
            <td><span class="badge <?php print $screen['online'] ? 'bg-green-lt' : 'bg-red-lt'; ?>"><?php print $screen['online'] ? 'Online' : 'Offline'; ?></span></td>
            <td class="text-end"><?php print $screen['plays']; ?></td>
            <td><a class="btn btn-sm btn-icon" href="/screens/<?php print $screen['id']; ?>/edit" title="Sửa"><i class="fa fa-pencil"></i></a></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <div class="card-footer d-flex align-items-center">
    <p class="m-0 text-secondary">Trang <?php print $page_no; ?> / <?php print $page_count; ?></p>
    <ul class="pagination m-0 ms-auto">
      <li class="page-item"><a class="page-link" href="?page=<?php print $page_no - 1; ?>"><i class="fa fa-chevron-left"></i></a></li>
      <li class="page-item active"><a class="page-link" href="?page=<?php print $page_no; ?>"><?php print $page_no; ?></a></li>
      <li class="page-item"><a class="page-link" href="?page=<?php print $page_no + 1; ?>"><i class="fa fa-chevron-right"></i></a></li>
    </ul>
  </div>
</div>
