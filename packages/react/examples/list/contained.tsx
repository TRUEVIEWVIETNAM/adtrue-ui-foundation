import type { CSSProperties } from "react";
import { Button, Card, CardActions, CardHeader, CardTitle, List, ListActions, ListBody, ListItem, ListLink, ListMeta, ListTitle } from "@adtrue/react";

const screens = [
  ["LED 01 · Sảnh chính", "Đang phát"], ["LED 02 · Thang máy A", "Đang phát"], ["LED 03 · Thang máy B", "Mất kết nối"], ["LED 04 · Quầy lễ tân", "Đang phát"], ["LED 05 · Cửa Đông", "Đang phát"],
  ["LED 06 · Cửa Tây", "Tạm dừng"], ["LED 07 · Khu ẩm thực", "Đang phát"], ["LED 08 · Bãi xe B1", "Đang phát"], ["LED 09 · Bãi xe B2", "Mất kết nối"], ["LED 10 · Hành lang", "Đang phát"],
];

export default function Example() {
  return (
    <Card flush aria-labelledby="cl-t">
      <CardHeader>
        <CardTitle id="cl-t">Màn hình trong nhóm Tầng 1</CardTitle>
        <CardActions><Button size="sm" type="button">Thêm màn hình</Button></CardActions>
      </CardHeader>
      <List aria-labelledby="cl-t" style={{ "--at-list-max-height": "240px" } as CSSProperties}>
        {screens.map(([t, m]) => (
          <ListItem key={t}>
            <ListBody><ListTitle>{t}</ListTitle><ListMeta>{m}</ListMeta></ListBody>
            <ListActions><ListLink href="#">Sửa</ListLink></ListActions>
          </ListItem>
        ))}
      </List>
    </Card>
  );
}
