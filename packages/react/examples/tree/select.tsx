import { Tree, TreeGroup, TreeLeaf } from "@adtrue/react";

export default function Example() {
  return (
    <Tree id="ts" aria-label="Phát trên" select="single">
      <TreeGroup label="Hà Nội" value="hn" defaultOpen>
        <TreeLeaf value="vincom">Vincom Bà Triệu · LED 01</TreeLeaf>
        <TreeLeaf value="royal" selected>Royal City · LCD 04</TreeLeaf>
      </TreeGroup>
      <TreeGroup label="TP.HCM" value="hcm">
        <TreeLeaf value="aeon">Aeon Tân Phú · Kiosk 03</TreeLeaf>
      </TreeGroup>
    </Tree>
  );
}
