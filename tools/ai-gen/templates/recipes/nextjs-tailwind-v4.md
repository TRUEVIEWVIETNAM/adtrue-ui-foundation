# Recipe: Next.js + Tailwind CSS v4

## Install

Do everything in [nextjs-app-router.md](./nextjs-app-router.md) first, then add `@adtrue/tokens` (tarball) for the Tailwind theme.

```bash
pnpm add ./vendor/adtrue-tokens-<version>.tgz
```

## Load

The Tailwind theme replaces Tailwind's default palette, radius, shadow and type scale with AdTRUE tokens, so `bg-primary`, `text-text-muted`, `rounded-md` resolve to `--at-*` variables and `bg-red-500` does not exist:

```css
@import "tailwindcss";
@import "@adtrue/tokens/tailwind.css";
@source "./index.html";
```

Point `@source` at your own files (`./app`, `./components`).

## Page shell

Use the components for every documented pattern (shell, tables, forms…). Tailwind is for page-specific layout around them, using token utilities only.

```tsx
export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
```

## Forms

Same as the Next.js recipe: `FormField` + controls. Do not restyle controls with utilities.

## Behaviors / JavaScript

Same as the Next.js recipe.

## Check

```bash
pnpm exec adtrue-ui check app components --format json
```

The checker flags arbitrary colors (`bg-[#5b3cc4]`, `text-[rgb(…)]`) as AT-COLOR-02.

## Pitfalls

- MUST NOT use arbitrary values for colors, spacing or radius (`p-[13px]`); use the token scale.
- MUST NOT rebuild a component (button, card, table) out of utilities.
