import { DescriptionDetail, DescriptionList, DescriptionRow, DescriptionTerm, Text } from "@adtrue/react";

export default function Example() {
  return (
    <DescriptionList>
      <DescriptionRow><DescriptionTerm>Stream key</DescriptionTerm><DescriptionDetail><Text mono truncate copyable copyLabel="Chép stream key" id="tx-key">live_8f3a2c91d7e04b6a9c1e5f20a7b3d4c8</Text></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Mã màn hình</DescriptionTerm><DescriptionDetail><Text mono copyable copyLabel="Chép mã màn hình" id="tx-id">LED-HN-001</Text></DescriptionDetail></DescriptionRow>
    </DescriptionList>
  );
}
