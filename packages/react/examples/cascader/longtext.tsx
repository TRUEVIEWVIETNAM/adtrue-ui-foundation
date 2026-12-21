import { Cascader } from "@adtrue/react";
import { industries, industryLevels } from "../_shared/industries";

const long = {
  retail: "Bán lẻ hàng tiêu dùng nhanh và hàng gia dụng",
  supermarket: "Siêu thị, đại siêu thị và cửa hàng trong trung tâm thương mại",
  convenience: "Cửa hàng tiện lợi mở cửa 24 giờ tại khu dân cư và toà văn phòng",
};

export default function Example() {
  return (
    <Cascader
      name="industry"
      label="Ngành hàng của nhà quảng cáo theo phân loại nội bộ năm 2027"
      legendProps={{ "data-at-longtext": "" }}
      levels={industryLevels}
      items={industries(long)}
      defaultValue={["retail", "supermarket", "convenience"]}
    />
  );
}
