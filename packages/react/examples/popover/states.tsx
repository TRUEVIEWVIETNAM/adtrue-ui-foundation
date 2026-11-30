import { Checkbox, Popover } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <Popover trigger={<><Icon name="filter_list" size={16} />Bộ lọc</>} label="Bộ lọc" title="Lọc màn hình" defaultOpen>
      <Checkbox label="Chỉ màn hình online" labelProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLSpanElement>} defaultChecked />
    </Popover>
  );
}
