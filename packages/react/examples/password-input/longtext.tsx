import { PasswordInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="pw-4" data-at-longtext="">Mật khẩu ứng dụng dùng cho kết nối với hệ thống quản lý màn hình bên ngoài</label>
      <PasswordInput id="pw-4" defaultValue="mot-mat-khau-rat-dai-de-kiem-tra-tran-chu-trong-o-nhap" />
    </div>
  );
}
