import { PasswordInput } from "@adtrue/react";

export default function Example() {
  return (
    <form>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-1">Mật khẩu</label>
      <PasswordInput id="pw-1" name="password" autoComplete="current-password" />
    </div>
    </form>
  );
}
