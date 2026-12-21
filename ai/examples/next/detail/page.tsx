import {
  Button, Card, CardBody, CardFooter, CardHeader, CardTitle, DescriptionDetail, DescriptionList, DescriptionRow, DescriptionTerm, DropdownMenu, FormField, FormFieldHint, FormFieldLabel, Grid, Mentions, MenuItem, MenuSeparator,
  StatusDot, Tab, TabList, TabPanel, Tabs, Timeline, TimelineItem, TimelineTime, TimelineTitle,
} from "@adtrue/react";
import { DemoShell, Header } from "../_ui/shell";
import { PEOPLE } from "../_ui/data";

export const metadata = { title: "Vincom Bà Triệu · LED 01 · AdTRUE" };

const LOG: { status?: "success" | "danger"; title: string; time: string }[] = [
  { status: "success", title: "Bắt đầu phát playlist Khuyến mãi cuối năm", time: "08:30" },
  { status: "danger", title: "Mất kết nối", time: "09:10" },
  { title: "Kết nối lại", time: "09:15" },
  { status: "success", title: "Tải xong video mới (3 file)", time: "09:22" },
];

export default function Page() {
  return (
    <DemoShell current="list" crumb="Chi tiết màn hình">
      <Header
        title="Vincom Bà Triệu · LED 01"
        description={<StatusDot status="danger">Offline 3 giờ</StatusDot>}
        actions={
          <DropdownMenu label="Thao tác" align="end">
            <MenuItem href="form" icon="pencil">Sửa</MenuItem>
            <MenuItem href="#" icon="download">Tải nhật ký</MenuItem>
            <MenuSeparator />
            <MenuItem danger icon="trash">Xoá màn hình</MenuItem>
          </DropdownMenu>
        }
      />
      <Tabs defaultValue="tab-info">
        <TabList aria-label="Chi tiết màn hình">
          <Tab value="tab-info" href="?tab=info">Thông tin</Tab>
          <Tab value="tab-schedule" href="?tab=schedule">Lịch phát</Tab>
          <Tab value="tab-log" href="?tab=log">Nhật ký</Tab>
        </TabList>
        <TabPanel value="tab-info" aria-label="Thông tin">
          <Grid cols={2}>
            <Card className="at-grid__cell" aria-labelledby="det-device">
              <CardHeader><CardTitle id="det-device">Thiết bị</CardTitle></CardHeader>
              <CardBody>
                <DescriptionList>
                  <DescriptionRow><DescriptionTerm>Mã màn hình</DescriptionTerm><DescriptionDetail>LED-HN-001</DescriptionDetail></DescriptionRow>
                  <DescriptionRow><DescriptionTerm>Vị trí</DescriptionTerm><DescriptionDetail>Vincom Bà Triệu, tầng 1, sảnh chính</DescriptionDetail></DescriptionRow>
                  <DescriptionRow><DescriptionTerm>Độ phân giải</DescriptionTerm><DescriptionDetail>1920 × 1080</DescriptionDetail></DescriptionRow>
                  <DescriptionRow><DescriptionTerm>Phiên bản player</DescriptionTerm><DescriptionDetail>4.12.0</DescriptionDetail></DescriptionRow>
                </DescriptionList>
              </CardBody>
            </Card>
            <Card className="at-grid__cell" aria-labelledby="det-play">
              <CardHeader><CardTitle id="det-play">Đang phát</CardTitle></CardHeader>
              <CardBody>
                <DescriptionList>
                  <DescriptionRow><DescriptionTerm>Playlist</DescriptionTerm><DescriptionDetail><a href="form">Khuyến mãi cuối năm</a></DescriptionDetail></DescriptionRow>
                  <DescriptionRow><DescriptionTerm>Lượt phát hôm nay</DescriptionTerm><DescriptionDetail>0</DescriptionDetail></DescriptionRow>
                  <DescriptionRow><DescriptionTerm>Lần kết nối cuối</DescriptionTerm><DescriptionDetail>06:12, 30/11/2026</DescriptionDetail></DescriptionRow>
                </DescriptionList>
              </CardBody>
            </Card>
            <form className="at-card at-grid__cell" method="post" action="detail" aria-labelledby="det-note">
              <CardHeader><CardTitle id="det-note">Ghi chú cho đồng nghiệp</CardTitle></CardHeader>
              <CardBody>
                <FormField><FormFieldLabel htmlFor="det-note-text">Ghi chú</FormFieldLabel><Mentions id="det-note-text" name="note" people={PEOPLE} aria-describedby="det-note-h" /><FormFieldHint id="det-note-h">Gõ @ để nhắc đồng nghiệp; người được nhắc nhận thông báo.</FormFieldHint></FormField>
              </CardBody>
              <CardFooter><Button type="submit" variant="filled">Gửi ghi chú</Button></CardFooter>
            </form>
          </Grid>
        </TabPanel>
        <TabPanel value="tab-schedule" aria-label="Lịch phát">
          <p>Thứ Hai – Chủ nhật, 08:00 – 22:00: Khuyến mãi cuối năm (12 video).</p>
        </TabPanel>
        <TabPanel value="tab-log" aria-label="Nhật ký">
          <Timeline>
            {LOG.map((l) => (
              <TimelineItem key={l.time} status={l.status}>
                <TimelineTitle>{l.title}</TimelineTitle>
                <TimelineTime dateTime={`2026-11-30T${l.time}`}>{l.time}</TimelineTime>
              </TimelineItem>
            ))}
          </Timeline>
        </TabPanel>
      </Tabs>
    </DemoShell>
  );
}
