import { IconButton, Tree, TreeGroup, TreeLeaf } from "@adtrue/react";

const actions = (name: string) => (
  <>
    <IconButton icon="pencil" variant="subtle" size="xs" label={`Sửa ${name}`} />
    <IconButton icon="trash" variant="subtle" size="xs" label={`Xoá ${name}`} />
  </>
);

export default function Example() {
  return (
    <Tree id="tc" aria-label="Chọn màn hình" check>
      <TreeGroup label="Hà Nội" checkbox count={2} defaultOpen>
        <TreeLeaf check={{ name: "screens[]", value: "vincom" }} actions={actions("Vincom Bà Triệu")}>Vincom Bà Triệu · LED 01</TreeLeaf>
        <TreeLeaf check={{ name: "screens[]", value: "royal", defaultChecked: true }} actions={actions("Royal City")}>Royal City · LCD 04</TreeLeaf>
      </TreeGroup>
      <TreeGroup label="TP.HCM" checkbox count={2} defaultOpen>
        <TreeLeaf check={{ name: "screens[]", value: "aeon" }}>Aeon Tân Phú · Kiosk 03</TreeLeaf>
        <TreeLeaf check={{ name: "screens[]", value: "landmark" }}>Landmark 81 · LED 02</TreeLeaf>
      </TreeGroup>
    </Tree>
  );
}
