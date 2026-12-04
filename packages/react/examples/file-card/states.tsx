import { FileCard, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <FileCard id="fc-2" name="danh-sach-man-hinh.csv" format="CSV" size="12 KB" icon="file-text" href="#" />
      <FileCard id="fc-3" name="bao-cao-thang-11.pdf" format="PDF" size="1,4 MB" icon="file-type-pdf" href="#" />
      <FileCard compact id="fc-4" name="man-hinh-offline-ha-noi.xlsx" format="Excel" size="9 KB" icon="table" href="#" />
    </Stack>
  );
}
