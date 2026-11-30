import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Alert, AuthBrand, AuthBrandLogo, AuthCard, AuthFoot, AuthForm, AuthLayout, AuthMain, AuthPitch, AuthTitle, Button, Checkbox, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <AuthLayout>
      <AuthBrand>
        <AuthBrandLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" />
        <AuthPitch>Quản lý màn hình quảng cáo, lịch phát và báo cáo ở một nơi.</AuthPitch>
      </AuthBrand>
      <AuthMain>
        <AuthCard>
          <AuthTitle>Đăng nhập</AuthTitle>
          <Alert status="danger" title="Sai email hoặc mật khẩu">Kiểm tra lại rồi thử lần nữa.</Alert>
          <AuthForm method="post" action="#">
            <FormField>
              <FormFieldLabel htmlFor="au-2-u">Email</FormFieldLabel>
              <FormFieldControl><Input id="au-2-u" type="email" name="email" autoComplete="username" required /></FormFieldControl>
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="au-2-p">Mật khẩu</FormFieldLabel>
              <FormFieldControl><Input id="au-2-p" type="password" name="password" autoComplete="current-password" required /></FormFieldControl>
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
