import { List, ListBody, ListItem, ListMeta, ListTitle, Result } from "@adtrue/react";

const skipped = ["Dòng 14", "Dòng 52", "Dòng 97"];

export default function Example() {
  return (
    <>
      <Result color="success" icon="circle-check" title="Nhập xong 120 màn hình" titleAs="h2" titleId="rs-ok" aria-labelledby="rs-ok" actions={<a className="at-btn at-btn--filled" href="#">Xem danh sách màn hình</a>} />
      <Result color="danger" icon="alert-circle" title="Không gửi được chiến dịch" titleAs="h2" titleId="rs-err" aria-labelledby="rs-err" actions={<><button className="at-btn at-btn--filled" type="button">Gửi lại</button><a className="at-btn" href="#">Về bản nháp</a></>}>
        Máy chủ duyệt đang bận. Dữ liệu chiến dịch vẫn được giữ nguyên.
      </Result>
      <Result
        color="warning"
        icon="alert-triangle"
        title="Nhập xong, 3 màn hình bị bỏ qua"
        titleAs="h2"
        titleId="rs-warn"
        aria-labelledby="rs-warn"
        actions={<><a className="at-btn at-btn--filled" href="#">Tải file lỗi</a><a className="at-btn" href="#">Xem danh sách màn hình</a></>}
        extra={<List aria-label="Dòng bị bỏ qua">{skipped.map((r) => <ListItem key={r}><ListBody><ListTitle>{r}</ListTitle><ListMeta>Thiếu mã màn hình</ListMeta></ListBody></ListItem>)}</List>}
      >
        117 màn hình đã được thêm. 3 dòng thiếu mã màn hình.
      </Result>
      <Result color="info" icon="info-circle" title="Đã lên lịch xuất báo cáo" titleAs="h2" titleId="rs-info" aria-labelledby="rs-info" actions={<a className="at-btn at-btn--filled" href="#">Về báo cáo</a>}>
        File sẽ được gửi qua email khi xong.
      </Result>
      <Result processing title="Đang xử lý video" titleAs="h2" titleId="rs-busy" aria-labelledby="rs-busy" actions={<a className="at-btn" href="#">Về thư viện</a>}>
        Video 1080p thường xử lý xong trong 2–3 phút. Bạn có thể rời trang này.
      </Result>
    </>
  );
}
