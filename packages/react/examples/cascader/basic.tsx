import { Cascader } from "@adtrue/react";
import { industries, industryLevels } from "../_shared/industries";

export default function Example() {
  return <Cascader name="industry" label="Ngành hàng" levels={industryLevels} items={industries()} />;
}
