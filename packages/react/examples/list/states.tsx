import { List, ListBody, ListItem, ListMeta, ListTitle } from "@adtrue/react";

export default function Example() {
  return (
    <List role="listbox" aria-label="Chọn playlist">
      <ListItem role="option" aria-selected="true" tabIndex={0}><ListBody><ListTitle>Đang chọn</ListTitle><ListMeta>12 video</ListMeta></ListBody></ListItem>
      <ListItem role="option" aria-selected="false" tabIndex={-1}><ListBody><ListTitle>Chưa chọn</ListTitle><ListMeta>4 video</ListMeta></ListBody></ListItem>
    </List>
  );
}
