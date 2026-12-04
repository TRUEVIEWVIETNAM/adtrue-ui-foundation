import { ADTRUE_UI_BASE, Icon } from "@adtrue/icons";
import { Alert, AuthBrand, AuthBrandLogo, AuthCard, AuthDesc, AuthEyebrow, AuthForm, AuthHeadline, AuthLayout, AuthLegal, AuthMain, AuthPitch, AuthRow, AuthShowcase, AuthTile, AuthTitle, Button, Checkbox, Divider, FormField, FormFieldControl, FormFieldLabel, Input, PasswordInput, Stack, ThemeIcon } from "@adtrue/react";

export default function Example() {
  return (
    <AuthLayout>
      <AuthBrand>
        <AuthBrandLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" />
        <AuthEyebrow>AdTRUE Cloud</AuthEyebrow>
        <AuthHeadline>Màn hình, lịch phát và báo cáo. <em>Ở một nơi.</em></AuthHeadline>
        <AuthPitch>Quản lý mạng màn hình quảng cáo của bạn, từ nội dung đến lượt phát.</AuthPitch>
        <AuthShowcase>
          <AuthTile>
            <p><strong>Hôm nay</strong></p>
            <Stack as="p" direction="row" gap={2}><ThemeIcon icon="device-desktop" size="sm" color="success" /><span>1.204 màn hình đang online</span></Stack>
            <Stack as="p" direction="row" gap={2}><ThemeIcon icon="player-play" size="sm" /><span>8.420 lượt phát hôm nay</span></Stack>
          </AuthTile>
        </AuthShowcase>
      </AuthBrand>
      <AuthMain>
        <AuthCard>
          <ThemeIcon icon="login-2" variant="light" size="lg" radius="full" />
          <AuthTitle>Đăng nhập</AuthTitle>
          <AuthDesc>Chào mừng trở lại AdTRUE Cloud.</AuthDesc>
          <Alert color="danger" title="Sai email hoặc mật khẩu">Kiểm tra lại rồi thử lần nữa.</Alert>
          <AuthForm method="post" action="#">
            <FormField>
              <FormFieldLabel htmlFor="au-2-u">Email</FormFieldLabel>
              <FormFieldControl><Input size="lg" id="au-2-u" type="email" name="email" autoComplete="username" placeholder="ten@congty.vn" required prefix={<Icon name="mail" size={16} />} /></FormFieldControl>
            </FormField>
            <FormField>
              <FormFieldLabel htmlFor="au-2-p">Mật khẩu</FormFieldLabel>
              <FormFieldControl><PasswordInput size="lg" id="au-2-p" name="password" autoComplete="current-password" required /></FormFieldControl>
            </FormField>
            <AuthRow>
              <Checkbox name="remember" label="Ghi nhớ đăng nhập" />
              <a href="#">Quên mật khẩu?</a>
            </AuthRow>
            <Button type="submit" variant="filled" size="lg" block>Đăng nhập</Button>
          </AuthForm>
          <Divider label="hoặc" />
          <Button asChild size="lg" block icon={<Icon name="id" size={16} />}><a href="#">Đăng nhập bằng AdTRUE ID</a></Button>
        </AuthCard>
        <AuthLegal>© 2026 AdTRUE · <a href="#">Điều khoản</a> · <a href="#">Bảo mật</a></AuthLegal>
      </AuthMain>
    </AuthLayout>
  );
}
