import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { AuthBrand, AuthBrandLogo, AuthCard, AuthFoot, AuthForm, AuthLayout, AuthMain, AuthPitch, AuthTitle, Button, Checkbox, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <AuthLayout>
      <AuthBrand>
        <AuthBrandLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" />
        <AuthPitch data-at-longtext="">Quản lý màn hình quảng cáo, lịch phát và báo cáo ở một nơi.</AuthPitch>
      </AuthBrand>
      <AuthMain>
        <AuthCard>
          <AuthTitle data-at-longtext="">Đăng nhập</AuthTitle>

          <AuthForm method="post" action="#">
            <FormField>
              <FormFieldLabel htmlFor="au-3-u">Email</FormFieldLabel>
              <FormFieldControl><Input id="au-3-u" type="email" name="email" autoComplete="username" required /></FormFieldControl>
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="au-3-p">Mật khẩu</FormFieldLabel>
              <FormFieldControl><Input id="au-3-p" type="password" name="password" autoComplete="current-password" required /></FormFieldControl>
            </FormField>
            <Checkbox name="remember" label="Ghi nhớ đăng nhập" />
            <Button type="submit" variant="primary" block>Đăng nhập</Button>
          </AuthForm>
          <AuthFoot><a href="#">Quên mật khẩu?</a></AuthFoot>
        </AuthCard>
      </AuthMain>
    </AuthLayout>
  );
}
