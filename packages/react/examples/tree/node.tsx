import { Tree, TreeGroup, TreeLeaf } from "@adtrue/react";

const name = "targets[]";

export default function Example() {
  return (
    <form>
      <Tree aria-label="Vị trí phát" check="node">
        <TreeGroup label="Toà A" check={{ name, value: "toa-a" }} defaultOpen>
          <TreeGroup label="Tầng 1" check={{ name, value: "tang-1" }} defaultOpen>
            <TreeLeaf check={{ name, value: "sanh" }}>Sảnh</TreeLeaf>
            <TreeLeaf check={{ name, value: "thang-may" }}>Thang máy</TreeLeaf>
          </TreeGroup>
          <TreeGroup label="Tầng 2" check={{ name, value: "tang-2" }} defaultOpen>
            <TreeLeaf check={{ name, value: "hanh-lang" }}>Hành lang</TreeLeaf>
            <TreeLeaf check={{ name, value: "phong-hop", disabled: true }}>Phòng họp (đang bảo trì)</TreeLeaf>
          </TreeGroup>
        </TreeGroup>
      </Tree>
    </form>
  );
}
