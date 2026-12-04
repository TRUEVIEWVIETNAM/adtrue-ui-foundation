---
components: [auth-layout, form-field, input, password-input, checkbox, button, divider, theme-icon, alert]
---
# Pattern: sign-in

## Use when

- Sign in, password reset, company choice before entering the app. Never inside the app shell.
- A service that signs in only through AdTRUE ID: same layout, one AdTRUE ID link instead of the form (see "AdTRUE ID only").

## Structure

- `at-auth` is the whole body: `at-auth__brand` (the navy panel) and `<main class="at-auth__main">` with `at-auth__card`, then `at-auth__legal`.
- Brand panel, top to bottom:
  - the logo;
  - `at-auth__eyebrow` (product name);
  - `at-auth__headline` (a 2–3 line greeting, a `<p>`; an `<em>` inside is the lavender accent);
  - `at-auth__pitch`;
  - `at-auth__showcase` with one or two `at-auth__tile` (figures or a short list; `at-auth__tile--subtle` for a navy tile).

  On phones the panel is a top strip: only the logo and the headline show.
- In the card:
  - an `at-theme-icon at-theme-icon--light at-theme-icon--lg at-theme-icon--round`;
  - the h1 (`at-auth__title`) and `at-auth__desc`;
  - an error `at-alert at-alert--danger` when sign-in failed;
  - the `at-auth__form` (fields `--at-space-4` apart): email with a `mail` prefix, `at-password-input`, and an `at-auth__row` with "remember me" and the password link;
  - a full-width primary button; every input and button in the card is large (`at-input--lg`, `at-btn--lg`);
  - then `<div class="at-divider__label">hoặc</div>` and the AdTRUE ID link `<a class="at-btn at-btn--lg at-btn--block">`.
- `at-auth__note` closes a card with a muted note (who to ask for access).
- Inputs use `autocomplete="username"` and `"current-password"`.

## Skeleton

```html
<div class="at-auth">
  <div class="at-auth__brand">
    <img class="at-auth__brand-logo" src="../adtrue-ui/brand/logo.png" alt="AdTRUE">
    <p class="at-auth__eyebrow">AdTRUE Cloud</p>
    <p class="at-auth__headline">Màn hình, lịch phát và báo cáo. <em>Ở một nơi.</em></p>
  </div>
  <main class="at-auth__main">
    <div class="at-auth__card">
      <h1 class="at-auth__title">Đăng nhập</h1>
      <p class="at-auth__desc">Chào mừng trở lại AdTRUE Cloud.</p>
      <form class="at-auth__form" method="post" action="login">
        <div class="at-field"><label class="at-field__label" for="login-email">Email</label><div class="at-field__control"><input class="at-input at-input--lg" id="login-email" type="email" name="email" autocomplete="username" required></div></div>
        <button class="at-btn at-btn--filled at-btn--lg at-btn--block" type="submit">Đăng nhập</button>
      </form>
      <div class="at-divider__label">hoặc</div>
      <a class="at-btn at-btn--lg at-btn--block" href="/auth/adtrue-id"><span class="at-btn__label">Đăng nhập bằng AdTRUE ID</span></a>
    </div>
    <p class="at-auth__legal">© 2026 AdTRUE · <a href="/terms">Điều khoản</a> · <a href="/privacy">Bảo mật</a></p>
  </main>
</div>
```

## AdTRUE ID only

No form and no password field. The card has the icon, the h1 ("Đăng nhập <service>"), `at-auth__desc`, one `<a class="at-btn at-btn--filled at-btn--lg at-btn--block">` to AdTRUE ID, and an `at-auth__note` on getting access.

```html
<div class="at-auth">
  <div class="at-auth__brand"><img class="at-auth__brand-logo" src="../adtrue-ui/brand/logo.png" alt="AdTRUE"><p class="at-auth__eyebrow">DOOH Transcoder</p></div>
  <main class="at-auth__main">
    <div class="at-auth__card">
      <h1 class="at-auth__title">Đăng nhập Transcoder</h1>
      <p class="at-auth__desc">Dùng tài khoản AdTRUE ID, tài khoản chung của mọi ứng dụng AdTRUE.</p>
      <a class="at-btn at-btn--filled at-btn--lg at-btn--block" href="/auth/adtrue-id"><span class="at-btn__label">Đăng nhập bằng AdTRUE ID</span></a>
      <div class="at-auth__note"><span>Chưa có quyền vào Transcoder? Liên hệ quản trị viên để được cấp.</span></div>
    </div>
  </main>
</div>
```

## Mistakes

- MUST NOT use a gradient or photo in the brand panel or its tiles; it is flat navy (`--at-color-sidebar-bg`).
- MUST NOT put the sign-in form inside `at-shell`.
- MUST NOT make the AdTRUE ID button a submit button of the password form; it is a link (a redirect to the identity provider) after the "hoặc" divider.
- MUST NOT make `at-auth__headline` a heading; the card title is the page's only h1.
