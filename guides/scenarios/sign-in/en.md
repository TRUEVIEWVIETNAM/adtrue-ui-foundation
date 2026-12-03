## Intent

Signing in proves who someone is; authorizing lets another app act for them. Both are gates people pass on the way to real work, so they must be short, plain and impossible to misread. They are also where attackers look first, so the screens must not leak whether an account exists, and the consent page must say exactly what is being granted.

These screens live outside the app: they use [Auth layout](/components/auth-layout/) (`at-auth`), never the app shell. AdTRUE ID is the shared account for every AdTRUE app, so its pages carry the AdTRUE brand panel, while the app asking for access is named in words.

## Flow

1. **Sign in.** Email and password, both labelled, with the browser's password manager able to fill them. One full-width filled button "Đăng nhập", and "Quên mật khẩu?" below the card.
2. **Error.** A wrong email or password shows one `at-alert--danger` above the form: "Sai email hoặc mật khẩu". The email stays filled; the password is cleared.
3. **One-time code** (new device, sensitive account). The next page says where the code was sent and how long it lasts. The code goes into a [Pin input](/components/pin-input/) inside the same `at-auth` card, with "Gửi lại mã" below.
4. **Consent** (only when another app asked to sign in with AdTRUE ID). The page names the app, the signed-in account and each permission in a [List](/components/list/). "Cho phép" is filled, "Từ chối" is the default button. Both are equally easy to reach.
5. **Return.** On success the person lands where they were going (the page they first opened, or the app that asked). On "Từ chối" the app is told and shows its own message.

## Rules

- **Never say which part of the credentials was wrong.** "Sai email hoặc mật khẩu" does not reveal to an attacker that an email has an account.
- **Use the right `autocomplete` on every field.** `username`, `current-password` and `one-time-code` let password managers and phones fill the form, which is both faster and safer.
- **Say where the code was sent, how long it lasts and how to get a new one.** People switch to their mailbox and back; without this they cannot tell whether to wait or retry.
- **Name the app, the account and every permission on the consent page.** People can only make a real decision when they see who is asking, as whom, and for what.
- **Make refusing as easy as allowing.** "Từ chối" sits right below "Cho phép" at the same size; hiding it turns consent into a trick.
- **Keep the sign-in page out of the app shell.** A sidebar without a session is broken navigation, and the brand panel tells people they are on the real AdTRUE ID.

## Do and don't

<!-- example: neutral-error -->

<!-- example: code-said-where -->

<!-- example: pin-no-label -->

<!-- example: vague-consent -->

## Accessibility

- The card title is the page's only h1; `at-auth__main` is the `main` landmark.
- Every input has a `label for`. The pin input's single field (`at-pin-input__single`) carries the `id`, so each cell is announced as "Mã xác thực, ô 2 / 6".
- The sign-in error uses `role="alert"` so it is read as soon as it appears; also move focus to the email field.
- The consent list is a plain `ul` with an `aria-label`, read as "list, 3 items" so people hear how many permissions there are.
- Everything works without JavaScript: forms post, the pin input is one field with `maxlength` that JavaScript splits into cells, and "Gửi lại mã" is a submit button.
- Never block paste in the password or code field; people paste from password managers and email.

## Extending

- **Other gates** (forgotten password, new password, choose a company after sign-in) use the same `at-auth` card: one h1, one short sentence, one form, one filled full-width button, one link in `at-auth__foot`.
- **Short explanations** under the title are a plain `p` inside `at-auth__card`; the card has no subtitle element, and its gap already spaces the paragraph.
- **Permissions with risk:** order them from least to most powerful and state the limit in `at-list__meta` ("Không xoá được chiến dịch"). For a dangerous permission (billing, deleting data), add an `at-alert--warning` above the buttons rather than colouring the list item.
- **App identity:** name the app in the title in words. An [Avatar](/components/avatar/) with initials may sit above the title; do not show a third-party logo you cannot verify.
- **SMS codes** follow the same page; say the masked phone number instead of the email.

Do not invent a consent card, a permission icon set or a coloured "Cho phép" banner. The page is `at-auth` + `at-list` + `at-btn`; if a future need cannot be met with these, raise it for the foundation instead of adding classes.

## AdTRUE example

AdTRUE ID, step by step: signing in with email and password, entering the one-time code sent by email, and the consent page shown when the AdTRUE Ads app asks to use the account.

<!-- example: signin -->

<!-- example: email-code -->

<!-- example: consent -->
