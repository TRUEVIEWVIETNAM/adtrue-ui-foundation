import {
  Button, CardBody, CardHeader, CardTitle, Card, DateRangePicker, FileUpload, FormField, FormFieldControl, FormFieldError, FormFieldHint, FormFieldLabel, Grid,
  Input, MultiSelect, NumberInput, Stack, TagsInput, Textarea, TimePicker,
} from "@adtrue/react";
import { DemoShell, Header } from "../_ui/shell";

export const metadata = { title: "Tạo playlist · AdTRUE" };

export default function Page() {
  return (
    <DemoShell current="form">
      <Header title="Tạo playlist" description="Playlist là danh sách video phát lần lượt trên màn hình." />
      <form className="at-stack at-stack--gap-6" method="post" action="list" noValidate>
        <Card aria-labelledby="fm-basic">
          <CardHeader><CardTitle id="fm-basic">Thông tin chung</CardTitle></CardHeader>
          <CardBody className="at-stack at-stack--gap-4">
            <FormField required>
              <FormFieldLabel htmlFor="pl-name">Tên playlist</FormFieldLabel>
              <FormFieldControl><Input id="pl-name" name="name" required invalid aria-describedby="pl-name-e" /></FormFieldControl>
              <FormFieldError id="pl-name-e">Không được để trống.</FormFieldError>
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="pl-note">Ghi chú</FormFieldLabel>
              <FormFieldControl><Textarea id="pl-note" name="note" rows={3} aria-describedby="pl-note-h" /></FormFieldControl>
              <FormFieldHint id="pl-note-h">Chỉ người trong công ty thấy ghi chú này.</FormFieldHint>
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="pl-groups">Nhóm màn hình</FormFieldLabel>
              <MultiSelect id="pl-groups" label="Nhóm màn hình" name="groups" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }, { label: "Miền Trung" }]} defaultValue={["Hà Nội"]} />
            </FormField>
            <Grid cols={2}>
              <FormField className="at-grid__cell"><FormFieldLabel htmlFor="pl-plays">Số lượt phát / giờ</FormFieldLabel><NumberInput id="pl-plays" name="plays" min={1} max={60} step={1} defaultValue={12} /></FormField>
              <FormField className="at-grid__cell">
                <FormFieldLabel htmlFor="pl-tags">Từ khoá</FormFieldLabel>
                <TagsInput id="pl-tags" name="tags" defaultValue={["Tết", "Khuyến mãi"]} aria-describedby="pl-tags-h" />
                <FormFieldHint id="pl-tags-h">Enter hoặc dấu phẩy để thêm.</FormFieldHint>
              </FormField>
            </Grid>
          </CardBody>
        </Card>
        <Card aria-labelledby="fm-time">
          <CardHeader><CardTitle id="fm-time">Thời gian phát</CardTitle></CardHeader>
          <CardBody className="at-stack at-stack--gap-4">
            <DateRangePicker id="pl" legend="Khoảng ngày" defaultValue={{ from: "2026-12-01", to: "2026-12-31" }} />
            <Grid cols={2}>
              <FormField className="at-grid__cell"><FormFieldLabel htmlFor="pl-start">Giờ bắt đầu</FormFieldLabel><TimePicker id="pl-start" name="start" defaultValue="08:00" /></FormField>
              <FormField className="at-grid__cell"><FormFieldLabel htmlFor="pl-end">Giờ kết thúc</FormFieldLabel><TimePicker id="pl-end" name="end" defaultValue="22:00" /></FormField>
            </Grid>
          </CardBody>
        </Card>
        <Card aria-labelledby="fm-media">
          <CardHeader><CardTitle id="fm-media">Video</CardTitle></CardHeader>
          <CardBody>
            <FileUpload id="pl-files" name="files" accept="video/mp4,image/png" maxSize={52428800} multiple hint="MP4 hoặc PNG, tối đa 50 MB" />
          </CardBody>
        </Card>
        <Stack direction="row" gap={2}>
          <Button type="submit" variant="filled">Lưu playlist</Button>
          <Button asChild variant="subtle" color="gray"><a href="list">Huỷ</a></Button>
        </Stack>
      </form>
    </DemoShell>
  );
}
