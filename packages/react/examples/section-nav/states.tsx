import { Card, CardBody, CardHeader, CardTitle, FormField, FormFieldLabel, Grid, Input, SectionNav, SectionNavLink, Stack } from "@adtrue/react";

const SECTIONS: [string, string, string[]][] = [
  ["general", "Chung", ["Tên màn hình", "Mã thiết bị", "Địa điểm"]],
  ["network", "Mạng", ["Wi-Fi", "Địa chỉ IP"]],
  ["display", "Hiển thị", ["Độ sáng", "Hướng màn hình", "Độ phân giải"]],
  ["schedule", "Lịch bật tắt", ["Giờ bật", "Giờ tắt"]],
  ["alerts", "Cảnh báo", ["Email nhận cảnh báo", "Ngưỡng offline (phút)"]],
  ["advanced", "Nâng cao", ["Ghi chú"]],
];

export default function Example() {
  return (
    <Grid layout="aside-main">
      <SectionNav label="Cài đặt màn hình">
        {SECTIONS.map(([id, title]) => (
          <SectionNavLink key={id} href={`#sn-${id}`}>{title}</SectionNavLink>
        ))}
        <SectionNavLink role="link" aria-disabled="true">Bảo mật (cần quyền)</SectionNavLink>
      </SectionNav>
      <Stack gap={4}>
        {SECTIONS.map(([id, title, fields]) => (
          <Card key={id} id={`sn-${id}`} aria-labelledby={`sn-${id}-t`}>
            <CardHeader><CardTitle id={`sn-${id}-t`}>{title}</CardTitle></CardHeader>
            <CardBody>
              <Stack gap={4}>
                {fields.map((f, i) => (
                  <FormField key={f}><FormFieldLabel htmlFor={`sn-${id}-${i}`}>{f}</FormFieldLabel><Input id={`sn-${id}-${i}`} /></FormField>
                ))}
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Stack>
    </Grid>
  );
}
