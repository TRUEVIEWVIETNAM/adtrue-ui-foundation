# Recipe: Next.js (App Router)

## Install

AdTRUE UI is not on npm. Install the packages from the GitHub Release (the repository is public, no token needed). `@adtrue/lint` gives the `adtrue-ui` command (`check`, `init`) and the Stylelint / ESLint configs:

```bash
pnpm add {{RELEASE_URL:react}} {{RELEASE_URL:css}} {{RELEASE_URL:js}} {{RELEASE_URL:icons}}
pnpm add -D {{RELEASE_URL:lint}}
```

Each tarball's own `@adtrue/*` dependencies point at the same release, so every package resolves once. To install from files in `vendor/` instead, also map every `@adtrue/*` to its vendored file in `pnpm.overrides`; otherwise the nested URLs install a second copy of `@adtrue/js`.

Then run `pnpm exec adtrue-ui init` once so the project's AI follows AdTRUE UI.

Copy the CSS dist (from `adtrue-ui-dist-<version>.zip`) to `public/adtrue-ui/` (commit it, or copy it in a `predev` / `prebuild` script).

## Load

Load the reset and the components CSS in the root layout with `<link>` tags. Do not add the `adtrue.js` script: client components load `@adtrue/js` themselves. Put `at-root` on `<body>` so plain text and links use the tokens. `<ColorSchemeScript />` applies the light / dark choice of `<ColorSchemeToggle />` (topbar, before the account menu) before the first paint; it sets `data-theme` on `<html>`, hence `suppressHydrationWarning`.

```tsx
import type { ReactNode } from "react";
import { ColorSchemeScript } from "@adtrue/react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue-reset.css`} />
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue.min.css`} />
      </head>
      <body className="at-root">{children}</body>
    </html>
  );
}
```

`next.config.ts` (`optimizePackageImports` keeps each page to the components it uses; `ADTRUE_UI_BASE` tells icons and examples where the dist is served, which matters under a `basePath`):

```ts
import type { NextConfig } from "next";

const basePath = process.env.NEXT_BASE_PATH || "";

const config: NextConfig = {
  basePath,
  // @adtrue/css dist is copied to public/adtrue-ui; tell the components (icon sprite) where it is served.
  // Import only the components a page uses (the barrel would otherwise pull every client component,
  // and with them @adtrue/js, into each page).
  experimental: { optimizePackageImports: ["@adtrue/react"] },
  env: { ADTRUE_UI_BASE: `${basePath}/adtrue-ui` },
};

export default config;
```

## Page shell

Pages stay Server Components; interactive library components (AppShell, menus, pickers…) are client components already. Follow `patterns/<page>.md` and copy the shell from `examples/next/_ui/shell.tsx`.

```tsx
import { AppShell, AppShellMain, AppShellSidebar, AppShellTopbar, Sidebar, SidebarItem, SidebarNav, Topbar, TopbarMenu, TopbarTitle } from "@adtrue/react";

export default function Page() {
  return (
    <AppShell>
      <AppShellSidebar>
        <Sidebar id="at-nav" aria-label="Điều hướng chính">
          <SidebarNav aria-label="Menu">
            <SidebarItem href="/dashboard" icon="layout-dashboard" current>Tổng quan</SidebarItem>
          </SidebarNav>
        </Sidebar>
      </AppShellSidebar>
      <AppShellTopbar><Topbar><TopbarMenu label="Mở menu" /><TopbarTitle>Công ty ATT Việt Nam</TopbarTitle></Topbar></AppShellTopbar>
      <AppShellMain as="main" id="content">{/* page content */}</AppShellMain>
    </AppShell>
  );
}
```

## Forms

Use the components (`FormField`, `Input`, `Select`, `DatePicker`…); they render the same markup as `components/<name>.md`. Server Actions work as usual: give fields a `name`.

```tsx
import { Button, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export function NameForm({ action }: { action: (data: FormData) => Promise<void> }) {
  return (
    <form action={action}>
      <FormField><FormFieldLabel htmlFor="name">Tên playlist</FormFieldLabel><FormFieldControl><Input id="name" name="name" required /></FormFieldControl></FormField>
      <Button type="submit" variant="filled">Lưu</Button>
    </form>
  );
}
```

## Behaviors / JavaScript

- MUST NOT call `init` / `destroy` from `@adtrue/js` yourself: client components attach on mount and detach on unmount.
- Controlled props: `value` + `onValueChange`, `open` + `onOpenChange`; the parent's value wins after each user change.
- Event handlers can only be passed from client components; wrap the page part that handles events in a `"use client"` file.

## Check

```bash
pnpm exec adtrue-ui check app components --format json
```

Editor and CI: the same rules as Stylelint and ESLint configs (`@adtrue/lint` ships both; ESLint needs your TypeScript parser for `.ts/.tsx`).

```js
// stylelint.config.mjs
export { default } from "@adtrue/lint/stylelint";
```

```js
// eslint.config.mjs
import adtrue from "@adtrue/lint/eslint";
export default [...adtrue]; // put your own config (e.g. typescript-eslint) before it
```

## Pitfalls

- Icons: `<Icon name>` from `@adtrue/icons` only knows the names the AdTRUE sprite holds (the system's own icons, listed in `tokens.md`). For any other icon, `pnpm add @tabler/icons-react` and render `<IconKey className="at-icon" size={20} stroke={1.5} aria-hidden />`; never another icon set or a CDN.
- Without `optimizePackageImports`, every page ships every client component.
- Under a `basePath`, set `ADTRUE_UI_BASE` or icons point at `/adtrue-ui` and 404.
- Do not import `@adtrue/js` (the auto-init build) in app code; it would attach a second time.
