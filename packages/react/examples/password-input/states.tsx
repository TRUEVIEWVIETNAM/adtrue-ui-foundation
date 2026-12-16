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
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-ro">Chỉ đọc</label>
      <PasswordInput id="pw-ro" defaultValue="adtrue-2026" readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-inv">Mật khẩu lỗi</label>
      <PasswordInput id="pw-inv" defaultValue="123" autoComplete="new-password" aria-invalid="true" aria-describedby="pw-inv-e" />
      <p className="at-field__error" id="pw-inv-e">Mật khẩu cần ít nhất 8 ký tự.</p>
    </div>
    </>
  );
}
