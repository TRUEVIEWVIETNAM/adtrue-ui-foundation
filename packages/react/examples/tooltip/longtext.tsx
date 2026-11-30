import { IconButton, Tooltip } from "@adtrue/react";

export default function Example() {
  return (
    <Tooltip id="tt-3" content={<span data-at-longtext="">Gợi ý</span>}>
      <IconButton label="Xuất" icon="download" />
    </Tooltip>
  );
}
