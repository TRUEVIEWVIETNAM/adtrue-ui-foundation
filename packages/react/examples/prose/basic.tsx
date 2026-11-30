import { Prose } from "@adtrue/react";

export default function Example() {
  return (
    <Prose>
      <h3>Tóm tắt 7 ngày</h3>
      <p>Tổng <strong>8.420 lượt phát</strong>, tăng 12% so với tuần trước. Dùng lệnh <code>/baocao</code> để xuất file.</p>
      <ul><li>Cao nhất: thứ Năm, 1.540 lượt</li><li>Thấp nhất: Chủ nhật, 860 lượt</li></ul>
      <table><thead><tr><th scope="col">Khu vực</th><th scope="col">Lượt phát</th></tr></thead><tbody><tr><td>Hà Nội</td><td>4.120</td></tr><tr><td>TP.HCM</td><td>3.300</td></tr></tbody></table>
      <blockquote><p>Số liệu tính đến 09:00 hôm nay.</p></blockquote>
    </Prose>
  );
}
