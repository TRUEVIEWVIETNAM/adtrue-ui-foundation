import { Tree, TreeGroup, TreeLeaf } from "@adtrue/react";

export default function Example() {
  return (
    <Tree aria-label="Nhóm màn hình">
      <TreeGroup label="Hà Nội" defaultOpen>
        <TreeLeaf href="#" data-at-longtext="">Vincom Bà Triệu · LED 01</TreeLeaf>
        <TreeLeaf href="#">Royal City · LCD 04</TreeLeaf>
      </TreeGroup>
      <TreeGroup label="TP.HCM">
        <TreeLeaf href="#">Aeon Tân Phú · Kiosk 03</TreeLeaf>
      </TreeGroup>
    </Tree>
  );
}
