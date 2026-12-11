import { List, ListActions, ListBodyLink, ListItem, ListLink, ListMeta, ListTitle } from "@adtrue/react";

export default function Example() {
  return (
    <List aria-label="Sự kiện gần đây">
      <ListItem>
        <ListBodyLink href="?screen=led-01"><ListTitle>LED 01 · Vincom Bà Triệu mất kết nối</ListTitle><ListMeta>09:42 · 12 phút trước</ListMeta></ListBodyLink>
      </ListItem>
      <ListItem>
        <ListBodyLink href="?screen=led-02"><ListTitle>LED 02 · Aeon Long Biên phát sai lịch</ListTitle><ListMeta>09:15 · 39 phút trước</ListMeta></ListBodyLink>
        <ListActions><ListLink href="?log=led-02">Xem log</ListLink></ListActions>
      </ListItem>
      <ListItem>
        <ListBodyLink href="?screen=kiosk-07"><ListTitle>Kiosk 07 · Lotte Mart online trở lại</ListTitle><ListMeta>08:50 · 1 giờ trước</ListMeta></ListBodyLink>
      </ListItem>
    </List>
  );
}
