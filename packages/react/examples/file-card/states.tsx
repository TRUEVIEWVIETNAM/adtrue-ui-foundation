import { FileCard, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <FileCard id="fc-2" name="danh-sach-man-hinh.csv" format="CSV" size="12 KB" icon="description" href="#" />
      <FileCard id="fc-3" name="bao-cao-thang-11.pdf" format="PDF" size="1,4 MB" icon="picture_as_pdf" href="#" />
    </Stack>
  );
}
