import { Cascader, Stack } from "@adtrue/react";
import { industries, industryLevels } from "../_shared/industries";

const path = ["retail", "supermarket", "convenience"];
const common = { name: "industry", levels: industryLevels, items: industries() };

export default function Example() {
  return (
    <Stack gap={4}>
      <Cascader label="Ngành hàng (đã chọn)" defaultValue={path} {...common} />
      <Cascader label="Ngành hàng (lỗi)" error="Chọn ngành hàng của nhà quảng cáo." errorId="cas-err" {...common} />
      <Cascader label="Ngành hàng (chỉ xem)" defaultValue={path} readOnly {...common} />
      <Cascader label="Ngành hàng (bị khoá)" defaultValue={path} disabled {...common} />
    </Stack>
  );
}
