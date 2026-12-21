import { BackToTop, PageHeader, PageHeaderDescription, PageHeaderMain, PageHeaderTitle, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Stack>
        <PageHeader><PageHeaderMain><PageHeaderTitle id="bt-long" tabIndex={-1} data-at-longtext="">Báo cáo lượt phát của Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)</PageHeaderTitle><PageHeaderDescription>Nhãn của nút nằm trong aria-label, nên chữ dài không làm nút to ra.</PageHeaderDescription></PageHeaderMain></PageHeader>
      </Stack>
      <BackToTop target="bt-long" visible label="Lên đầu trang: Báo cáo lượt phát của Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B" />
    </>
  );
}
