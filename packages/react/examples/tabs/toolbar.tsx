import { FormField, FormFieldControl, FormFieldLabel, Select, Stack, Tabs } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" wrap align="end">
      <Tabs variant="pills" flush>
        <div className="at-tabs__list" role="group" aria-label="Khoảng thời gian">
          <button className="at-tabs__tab" type="button" aria-pressed="true">7 ngày</button>
          <button className="at-tabs__tab" type="button" aria-pressed="false">14 ngày</button>
          <button className="at-tabs__tab" type="button" aria-pressed="false">30 ngày</button>
        </div>
      </Tabs>
      <FormField>
        <FormFieldLabel htmlFor="tbt-company">Công ty</FormFieldLabel>
        <FormFieldControl>
          <Select id="tbt-company">
            <option>Tất cả công ty</option>
            <option>Vincom Retail</option>
            <option>Aeon Việt Nam</option>
          </Select>
        </FormFieldControl>
      </FormField>
    </Stack>
  );
}
