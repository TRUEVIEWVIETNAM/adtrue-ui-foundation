import { IconButton, Tooltip } from "@adtrue/react";

export default function Example() {
  return (
    <Tooltip id="tt-2" content="Không có quyền xoá">
      <IconButton label="Xoá" icon="download" />
    </Tooltip>
  );
}
