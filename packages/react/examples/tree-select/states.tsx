import { TreeSelect } from "@adtrue/react";
import { screenTree } from "../_shared/screen-tree";

const common = { name: "screens[]", items: screenTree(), placeholder: "Chọn màn hình", searchPlaceholder: "Tìm màn hình" };

export default function Example() {
  return (
    <div className="at-stack at-stack--gap-4">
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s1">Màn hình (đã chọn sẵn)</label>
        <TreeSelect id="ts-s1" label="Màn hình (đã chọn sẵn)" defaultValue={["royal"]} {...common} />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s2">Màn hình (lỗi)</label>
        <TreeSelect id="ts-s2" label="Màn hình (lỗi)" invalid aria-describedby="ts-s2-err" {...common} />
        <p className="at-field__error" id="ts-s2-err">Chọn ít nhất một màn hình.</p>
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s3">Màn hình (bị khoá)</label>
        <TreeSelect id="ts-s3" label="Màn hình (bị khoá)" defaultValue={["royal"]} disabled {...common} />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s4">Màn hình (chỉ xem)</label>
        <TreeSelect id="ts-s4" label="Màn hình (chỉ xem)" defaultValue={["royal"]} readOnly {...common} />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s5">Màn hình (đang tải)</label>
        <TreeSelect id="ts-s5" label="Màn hình (đang tải)" loading {...common} />
      </div>
    </div>
  );
}
