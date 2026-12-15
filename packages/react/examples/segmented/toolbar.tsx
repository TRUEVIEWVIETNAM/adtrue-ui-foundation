import { FormField, FormFieldControl, FormFieldLabel, SegmentedControl, Select, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" wrap align="end">
      <SegmentedControl
        label="Khoảng thời gian"
        options={[
          { label: "7 ngày", href: "?days=7" },
          { label: "14 ngày", href: "?days=14" },
          { label: "30 ngày", href: "?days=30" },
        ]}
      />
      <FormField>
        <FormFieldLabel htmlFor="sgt-company">Công ty</FormFieldLabel>
        <FormFieldControl>
          <Select id="sgt-company">
            <option>Tất cả công ty</option>
            <option>Vincom Retail</option>
            <option>Aeon Việt Nam</option>
          </Select>
        </FormFieldControl>
      </FormField>
    </Stack>
  );
}
