import { Card, CardHeader, CardTitle, Confirm, DialogTrigger, List, ListActions, ListBody, ListItem, ListMeta, ListTitle } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Card flush danger aria-labelledby="cd-dz-t">
        <CardHeader><CardTitle id="cd-dz-t">Vùng nguy hiểm</CardTitle></CardHeader>
        <List aria-labelledby="cd-dz-t">
          <ListItem><ListBody><ListTitle>Xoá nhật ký gọi playlist</ListTitle><ListMeta>Chạy riêng, không hoàn tác</ListMeta></ListBody><ListActions><DialogTrigger target="cd-dz-logs" asChild variant="outline" color="danger"><a href="#">Xoá nhật ký</a></DialogTrigger></ListActions></ListItem>
          <ListItem><ListBody><ListTitle>Đặt lại cấu hình màn hình</ListTitle><ListMeta>43 màn hình về giá trị mặc định, không hoàn tác</ListMeta></ListBody><ListActions><DialogTrigger target="cd-dz-reset" asChild variant="outline" color="danger"><a href="#">Đặt lại cấu hình</a></DialogTrigger></ListActions></ListItem>
        </List>
      </Card>
      <Confirm id="cd-dz-logs" title="Xoá nhật ký gọi playlist?" description="Mọi lượt gọi playlist đã ghi sẽ mất khỏi báo cáo. Không thể hoàn tác." confirmLabel="Xoá nhật ký" />
      <Confirm id="cd-dz-reset" title="Đặt lại cấu hình của 43 màn hình?" description="Cấu hình riêng của từng màn hình sẽ mất. Không thể hoàn tác." confirmLabel="Đặt lại cấu hình" />
    </>
  );
}
