import { ADTRUE_UI_BASE, Icon } from "@adtrue/icons";
import { AuthBrand, AuthBrandLogo, AuthCard, AuthDesc, AuthEyebrow, AuthHeadline, AuthLayout, AuthLegal, AuthMain, AuthNote, AuthPitch, AuthShowcase, AuthTile, AuthTitle, Button, Stack, ThemeIcon } from "@adtrue/react";

export const metadata = { title: "Đăng nhập Transcoder · AdTRUE" };

export default function Page() {
  return (
    <AuthLayout>
      <AuthBrand>
        <AuthBrandLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" />
        <AuthEyebrow>DOOH Transcoder</AuthEyebrow>
        <AuthHeadline>Chuyển mã video cho mọi màn hình. <em>Tự động.</em></AuthHeadline>
        <AuthPitch>Dịch vụ nội bộ của AdTRUE. Đăng nhập bằng tài khoản AdTRUE ID của bạn.</AuthPitch>
        <AuthShowcase>
          <AuthTile subtle>
            <p><strong>Đăng nhập không mật khẩu</strong></p>
            <Stack as="p" direction="row" gap={2}><Icon name="mail" size={16} /><span>Mã 6 số qua email</span></Stack>
            <Stack as="p" direction="row" gap={2}><Icon name="shield-check" size={16} /><span>Quyền do quản trị cấp</span></Stack>
          </AuthTile>
        </AuthShowcase>
      </AuthBrand>
      <AuthMain as="main">
        <AuthCard>
          <ThemeIcon icon="shield-check" variant="light" size="lg" radius="full" />
          <AuthTitle>Đăng nhập Transcoder</AuthTitle>
          <AuthDesc>Dùng tài khoản AdTRUE ID, tài khoản chung của mọi ứng dụng AdTRUE.</AuthDesc>
          <Button asChild variant="filled" size="lg" block icon={<Icon name="id" size={16} />}><a href="dashboard">Đăng nhập bằng AdTRUE ID</a></Button>
          <AuthNote><Icon name="info-circle" size={16} /><span>Chưa có quyền vào Transcoder? Liên hệ quản trị viên để được cấp.</span></AuthNote>
        </AuthCard>
        <AuthLegal>© 2026 AdTRUE · <a href="#">Điều khoản</a> · <a href="#">Bảo mật</a></AuthLegal>
      </AuthMain>
    </AuthLayout>
  );
}
