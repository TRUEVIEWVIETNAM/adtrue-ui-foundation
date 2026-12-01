import { PasswordInput } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-2">Mật khẩu mới</label>
      <PasswordInput id="pw-2" defaultValue="adtrue-2026" autoComplete="new-password" />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-3">Đã khoá</label>
      <PasswordInput id="pw-3" defaultValue="adtrue" disabled />
    </div>
    </>
  );
}
