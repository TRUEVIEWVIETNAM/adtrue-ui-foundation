import type { ReactNode } from "react";
import { Button, Card, CardBody, CardFooter, CardHeader, CardTitle, ColorPicker, Confirm, DialogTrigger, FormField, FormFieldControl, FormFieldHint, FormFieldLabel, Input, List, ListActions, ListBody, ListItem, ListMeta, ListTitle, Select, Stack, Switch, Tab, TabList, TabPanel, Tabs } from "@adtrue/react";
import { DemoShell, Header } from "../_ui/shell";

export const metadata = { title: "Cài đặt · AdTRUE" };

/** One settings block: a form styled as a card with a save footer. */
function Block({ id, title, gap, children }: { id: string; title: string; gap: 3 | 4; children: ReactNode }) {
  return (
    <form className="at-card" method="post" action="settings" aria-labelledby={id}>
      <CardHeader><CardTitle id={id}>{title}</CardTitle></CardHeader>
      <CardBody className={`at-stack at-stack--gap-${gap}`}>{children}</CardBody>
      <CardFooter><Button type="submit" variant="filled">Lưu thay đổi</Button></CardFooter>
    </form>
  );
}

export default function Page() {
  return (
    <DemoShell current="settings">
      <Header title="Cài đặt" description="Áp dụng cho toàn bộ Công ty ATT Việt Nam." />
      <Stack gap={6}>
        <Tabs defaultValue="set-general">
          <TabList aria-label="Nhóm cài đặt">
            <Tab value="set-general" href="?tab=general">Chung</Tab>
            <Tab value="set-notify" href="?tab=notify">Thông báo</Tab>
            <Tab value="set-playback" href="?tab=playback">Phát nội dung</Tab>
          </TabList>
          <TabPanel value="set-general" aria-label="Chung">
            <Block id="set-general-t" title="Thông tin công ty" gap={4}>
              <FormField><FormFieldLabel htmlFor="set-name">Tên công ty</FormFieldLabel><FormFieldControl><Input id="set-name" name="company" defaultValue="Công ty ATT Việt Nam" /></FormFieldControl></FormField>
              <FormField><FormFieldLabel htmlFor="set-brand">Màu thương hiệu</FormFieldLabel><ColorPicker id="set-brand" name="brand_color" defaultValue="#5b3cc4" labels={{ hex: "Mã màu thương hiệu (hex)" }} /><FormFieldHint>Dùng cho nút và tiêu đề trên màn hình quảng cáo.</FormFieldHint></FormField>
              <FormField><FormFieldLabel htmlFor="set-lang">Ngôn ngữ giao diện</FormFieldLabel><Select id="set-lang" name="lang" defaultValue="Tiếng Việt"><option>Tiếng Việt</option><option>English</option><option>日本語</option></Select></FormField>
              <FormField><FormFieldLabel htmlFor="set-tz">Múi giờ</FormFieldLabel><Select id="set-tz" name="tz" defaultValue="(GMT+7) Hà Nội"><option>(GMT+7) Hà Nội</option><option>(GMT+9) Tokyo</option></Select></FormField>
            </Block>
          </TabPanel>
          <TabPanel value="set-notify" aria-label="Thông báo">
            <Block id="set-notify-t" title="Gửi thông báo khi" gap={3}>
              <Switch label="Màn hình offline quá 15 phút" name="notify_offline" defaultChecked />
              <Switch label="Phát lỗi file" name="notify_file" defaultChecked />
              <Switch label="Báo cáo tuần (thứ Hai, 08:00)" name="notify_weekly" />
            </Block>
          </TabPanel>
          <TabPanel value="set-playback" aria-label="Phát nội dung">
            <Block id="set-playback-t" title="Phát nội dung" gap={3}>
              <Switch label="Tự động phát khi màn hình khởi động" name="autoplay" defaultChecked />
              <Switch label="Tải trước video của ngày hôm sau" name="prefetch" defaultChecked />
            </Block>
          </TabPanel>
        </Tabs>
        <Card flush danger aria-labelledby="set-dz-t">
          <CardHeader><CardTitle id="set-dz-t">Vùng nguy hiểm</CardTitle></CardHeader>
          <List aria-labelledby="set-dz-t">
            <ListItem><ListBody><ListTitle>Xoá nhật ký gọi playlist</ListTitle><ListMeta>Chạy riêng, không hoàn tác</ListMeta></ListBody><ListActions><DialogTrigger target="set-dz-logs" asChild variant="outline" color="danger"><a href="#">Xoá nhật ký</a></DialogTrigger></ListActions></ListItem>
            <ListItem><ListBody><ListTitle>Đặt lại cấu hình màn hình</ListTitle><ListMeta>43 màn hình về giá trị mặc định, không hoàn tác</ListMeta></ListBody><ListActions><DialogTrigger target="set-dz-reset" asChild variant="outline" color="danger"><a href="#">Đặt lại cấu hình</a></DialogTrigger></ListActions></ListItem>
          </List>
        </Card>
        <Confirm id="set-dz-logs" title="Xoá nhật ký gọi playlist?" description="Mọi lượt gọi playlist đã ghi sẽ mất khỏi báo cáo. Không thể hoàn tác." confirmLabel="Xoá nhật ký" />
        <Confirm id="set-dz-reset" title="Đặt lại cấu hình của 43 màn hình?" description="Cấu hình riêng của từng màn hình sẽ mất. Không thể hoàn tác." confirmLabel="Đặt lại cấu hình" />
      </Stack>
    </DemoShell>
  );
}
