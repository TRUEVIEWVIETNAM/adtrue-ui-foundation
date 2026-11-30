import { IconButton, Tooltip } from "@adtrue/react";

export default function Example() {
  return (
    <Tooltip id="tt-1" content="Xuất danh sách ra Excel">
      <IconButton label="Xuất" icon="download" />
    </Tooltip>
  );
}
