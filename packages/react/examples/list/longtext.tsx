import { List, ListActions, ListBody, ListItem, ListLink, ListMeta, ListTitle } from "@adtrue/react";

export default function Example() {
  return (
    <List aria-label="Playlist">
      <ListItem>
        <ListBody><ListTitle data-at-longtext="">Khuyến mãi Tết</ListTitle><ListMeta>12 video · 08:30</ListMeta></ListBody>
        <ListActions><ListLink href="#">Sửa</ListLink></ListActions>
      </ListItem>
      <ListItem>
        <ListBody><ListTitle>Thông báo nội bộ</ListTitle><ListMeta>4 video · 02:10</ListMeta></ListBody>
      </ListItem>
    </List>
  );
}
