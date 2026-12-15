import { Input, Preset, PresetItem } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-4" action="#">
      <Preset label="Chọn nhanh khoảng thời gian cho chiến dịch quảng cáo dịp cuối năm" labelId="pr-6-label">
        <PresetItem values={{ campaign_end: "2027-02-28" }} hint="Từ hôm nay đến hết ngày 28/02/2027 (sau Tết Nguyên đán)"><span data-at-longtext="">Toàn bộ mùa mua sắm cuối năm và Tết Nguyên đán</span></PresetItem>
        <PresetItem values={{ campaign_end: "Chiendichquangcaodaikhongcokhoangtrang" }} hint="Mãkhuyếnmãirấtdàikhôngcókhoảngtrắngnàocả">Tênrấtdàikhôngcókhoảngtrắng</PresetItem>
      </Preset>
      <div className="at-field"><label className="at-field__label" htmlFor="pr-6-end">Ngày kết thúc</label><Input id="pr-6-end" name="campaign_end" /></div>
    </form>
  );
}
