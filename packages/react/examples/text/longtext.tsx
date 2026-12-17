import type { CSSProperties } from "react";
import { Stack, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Text } from "@adtrue/react";

const LONG = "Chiến dịch Tết Nguyên Đán 2027 · Hệ thống màn hình LED Vincom Bà Triệu, Vincom Royal City và Aeon Mall Long Biên (khung giờ vàng 18:00–22:00)";

export default function Example() {
  return (
    <>
      <Stack direction="row" gap={3}>
        <Text truncate data-at-longtext="">{LONG}</Text>
      </Stack>
      <Table>
        <caption className="at-sr-only">Chiến dịch</caption>
        <TableHead><TableRow><TableHeaderCell>Chiến dịch</TableHeaderCell><TableHeaderCell>Lượt phát</TableHeaderCell></TableRow></TableHead>
        <TableBody><TableRow><TableCell label="Chiến dịch"><Text truncate style={{ "--at-text-max": "160px" } as CSSProperties} data-at-longtext="">{LONG}</Text></TableCell><TableCell label="Lượt phát">12.480</TableCell></TableRow></TableBody>
      </Table>
      <p><Text lines={3} data-at-longtext="">{`${LONG}. Nội dung gồm 4 video 15 giây, phát xen kẽ với playlist mặc định của từng toà nhà; lịch phát tự dừng khi màn hình báo lỗi nhiệt độ hoặc mất kết nối quá 15 phút, và tự chạy lại khi kết nối ổn định. ${LONG}.`}</Text></p>
    </>
  );
}
