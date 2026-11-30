import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { AuthBrand, AuthBrandLogo, AuthCard, AuthFoot, AuthForm, AuthLayout, AuthMain, AuthPitch, AuthTitle, Button, Checkbox, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export const metadata = { title: "Đăng nhập · AdTRUE" };

export default function Page() {
  return (
    <AuthLayout>
      <AuthBrand>
        <AuthBrandLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" />
        <AuthPitch>Quản lý màn hình quảng cáo, lịch phát và báo cáo ở một nơi.</AuthPitch>
      </AuthBrand>
      <AuthMain as="main">
        <AuthCard>
          <AuthTitle>Đăng nhập</AuthTitle>
          <AuthForm method="post" action="dashboard">
            <FormField><FormFieldLabel htmlFor="login-email">Email</FormFieldLabel><FormFieldControl><Input id="login-email" type="email" name="email" autoComplete="username" required /></FormFieldControl></FormField>
            <FormField><FormFieldLabel htmlFor="login-pass">Mật khẩu</FormFieldLabel><FormFieldControl><Input id="login-pass" type="password" name="password" autoComplete="current-password" required /></FormFieldControl></FormField>
            <Checkbox name="remember" label="Ghi nhớ đăng nhập" />
            <Button type="submit" variant="primary" block>Đăng nhập</Button>
          </AuthForm>
          <AuthFoot><a href="#">Quên mật khẩu?</a></AuthFoot>
        </AuthCard>
      </AuthMain>
    </AuthLayout>
  );
}
