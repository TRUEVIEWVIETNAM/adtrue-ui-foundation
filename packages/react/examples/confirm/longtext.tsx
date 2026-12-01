import { Confirm, DialogTrigger } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="cf-3" variant="filled" color="danger">Xoá playlist</DialogTrigger>
      <Confirm
        id="cf-3"
        title="Xoá playlist “Khuyến mãi Tết”?"
        titleProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLHeadingElement>}
        description="Playlist sẽ bị gỡ khỏi 12 màn hình. Không thể hoàn tác."
        confirmLabel="Xoá"
      />
    </>
  );
}
