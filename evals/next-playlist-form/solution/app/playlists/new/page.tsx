import {
  Button, Card, CardBody, CardHeader, CardTitle, DatePicker, FormField, FormFieldControl, FormFieldError, FormFieldLabel, Input, MultiSelect,
  PageHeader, PageHeaderDescription, PageHeaderMain, PageHeaderTitle, Stack, Textarea,
} from "@adtrue/react";

export const metadata = { title: "Tạo playlist · AdTRUE" };

const SCREENS = [{ label: "Vincom Bà Triệu · LED 01" }, { label: "Royal City · LCD 04" }, { label: "Times City · LED 02" }];

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const nameError = error === "name";
  return (
    <>
      <PageHeader>
        <PageHeaderMain>
          <PageHeaderTitle>Tạo playlist</PageHeaderTitle>
          <PageHeaderDescription>Playlist là danh sách video phát lần lượt trên màn hình.</PageHeaderDescription>
        </PageHeaderMain>
      </PageHeader>
      <form className="at-stack at-stack--gap-6" method="post" action="/playlists">
        <Card aria-labelledby="pl-basic">
          <CardHeader><CardTitle id="pl-basic">Thông tin chung</CardTitle></CardHeader>
          <CardBody className="at-stack at-stack--gap-4">
            <FormField required>
              <FormFieldLabel htmlFor="pl-name">Tên playlist</FormFieldLabel>
              <FormFieldControl>
                <Input id="pl-name" name="name" required invalid={nameError} aria-describedby={nameError ? "pl-name-e" : undefined} />
              </FormFieldControl>
              {nameError ? <FormFieldError id="pl-name-e">Tên playlist là bắt buộc.</FormFieldError> : null}
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="pl-note">Mô tả</FormFieldLabel>
              <FormFieldControl><Textarea id="pl-note" name="description" rows={3} /></FormFieldControl>
            </FormField>
          </CardBody>
        </Card>
        <Card aria-labelledby="pl-play">
          <CardHeader><CardTitle id="pl-play">Phát ở đâu, khi nào</CardTitle></CardHeader>
          <CardBody className="at-stack at-stack--gap-4">
            <FormField>
              <FormFieldLabel htmlFor="pl-screens">Màn hình</FormFieldLabel>
              <MultiSelect id="pl-screens" label="Màn hình" name="screens" options={SCREENS} />
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="pl-start">Ngày bắt đầu</FormFieldLabel>
              <FormFieldControl><DatePicker id="pl-start" name="start" /></FormFieldControl>
            </FormField>
          </CardBody>
        </Card>
        <Stack direction="row" gap={2}>
          <Button type="submit" variant="filled">Lưu playlist</Button>
          <Button asChild variant="subtle" color="gray"><a href="/playlists">Huỷ</a></Button>
        </Stack>
      </form>
    </>
  );
}
