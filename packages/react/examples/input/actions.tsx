import { Input, InputAction, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <div className="at-field">
        <label className="at-field__label" htmlFor="in-rtmp">URL server RTMP</label>
        <Input id="in-rtmp" type="text" mono readOnly defaultValue="rtmp://live.adtrue.vn/app" actions={<InputAction aria-label="Chép URL server" copy="in-rtmp" />} />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="in-key">Stream key</label>
        <Input
          id="in-key"
          type="password"
          mono
          readOnly
          defaultValue="live_8f3a91c2e7b44d05"
          actions={
            <>
              <InputAction aria-label="Hiện stream key" reveal="in-key" />
              <InputAction aria-label="Chép stream key" copy="in-key" />
            </>
          }
        />
      </div>
    </Stack>
  );
}
