---
components: [auth-layout, form-field, input, checkbox, button, alert]
---
# Pattern: sign-in

## Use when

- Sign in, password reset, company choice before entering the app. Never inside the app shell.

## Structure

- `at-auth` is the whole body: `at-auth__brand` (navy panel with the logo and a one-line pitch, a top strip on phones) and `<main class="at-auth__main">` with `at-auth__card`.
- In the card: the h1 (`at-auth__title`), an error `at-alert at-alert--danger` when sign-in failed, the `at-auth__form` (fields `--at-space-4` apart), a full-width primary button, and `at-auth__foot` for the password link.
- Inputs use `autocomplete="username"` and `"current-password"`.

## Skeleton

```html
<div class="at-auth">
  <div class="at-auth__brand"><img class="at-auth__brand-logo" src="../adtrue-ui/brand/logo.png" alt="AdTRUE"></div>
  <main class="at-auth__main">
    <div class="at-auth__card">
      <h1 class="at-auth__title">Đăng nhập</h1>
      <form class="at-auth__form" method="post" action="login">
        <div class="at-field"><label class="at-field__label" for="login-email">Email</label><div class="at-field__control"><input class="at-input" id="login-email" type="email" name="email" autocomplete="username" required></div></div>
        <button class="at-btn at-btn--primary at-btn--block" type="submit">Đăng nhập</button>
      </form>
    </div>
  </main>
</div>
```

## Mistakes

- MUST NOT use a gradient or photo in the brand panel; it is flat navy (`--at-color-sidebar-bg`).
- MUST NOT put the sign-in form inside `at-shell`.
