import { Confirm, DialogTrigger } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="cf-2" variant="danger">Xoá playlist</DialogTrigger>
      <Confirm
        id="cf-2"
        inline
        title="Xoá playlist “Khuyến mãi Tết”?"
        titleProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLHeadingElement>}
        description="Playlist sẽ bị gỡ khỏi 12 màn hình. Không thể hoàn tác."
        confirmLabel="Xoá"
      />
    </>
  );
}
