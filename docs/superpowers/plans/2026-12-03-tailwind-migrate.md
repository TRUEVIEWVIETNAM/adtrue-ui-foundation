# F6 thu nhỏ (AT-MIGRATE-02) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `adtrue-ui check --migrate` báo các class Tailwind / TailAdmin không còn hoạt động khi dùng theme AdTRUE, kèm gợi ý token thay.

**Architecture:**
- `@adtrue/tokens` sinh thêm `dist/tailwind-theme.json` (tên màu, cỡ chữ, bo góc, bóng, font có trong theme).
- `@adtrue/lint` thêm `src/tailwind.ts` với hàm `tailwindFindings(file, raw)`. CLI gọi hàm này khi có `--migrate`, cạnh `legacyFindings`.

**Spec:** `docs/superpowers/specs/2026-12-03-tailwind-migrate-design.md`

## Global Constraints

- Rule ID `AT-MIGRATE-02`, `mode: "migrate"`, `level: "error"`. Tên tiện ích theo Tailwind v4.
- File `ai/` sinh bằng `pnpm ai`. `pnpm check` xanh. Chỉ commit khi người dùng cho phép.

## Review Focus

1. **Tiện ích hợp lệ bị báo nhầm** (`text-center`, `border-2`, `ring-2`, `rounded-full`, `bg-transparent`, `text-text-muted`, `bg-primary/50`, `hover:bg-primary-hover`). → Test Task 2.
2. **Class trong `cn()` / `clsx()` bị bỏ sót.** → Test Task 2.
3. **`dark:` nhưng giá trị là token AdTRUE** (`dark:bg-surface`): không báo lỗi màu, chỉ gợi ý bỏ `dark:` vì thừa. Cần chốt rõ. → Task 2: không báo; chỉ báo khi giá trị không có trong theme.

---

### Task 1: Tokens sinh `tailwind-theme.json`

**Files:** `packages/tokens/src/emit-tailwind.ts` (thêm `emitTailwindTheme(tokens): TailwindTheme`), `packages/tokens/src/build.ts` (ghi `dist/tailwind-theme.json`), test `packages/tokens/test/*.test.ts`

**Interfaces:** `interface TailwindTheme { colors: string[]; text: string[]; radius: string[]; shadow: string[]; font: string[] }`, chỉ gồm tên, không tiền tố. Ví dụ `colors` có `"text-muted"`, `text` có `"sm"`, `font` có `"sans"` và `"semibold"`.

- [ ] Test: `emitTailwindTheme(tokens)` khớp đúng các khoá `--color-*`, `--text-*` (không gồm `--line-height`), `--radius-*`, `--shadow-*`, `--font-*` / `--font-weight-*` mà `emitTailwind` ghi ra. `colors` chứa `primary` và không chứa `gray-500`.
- [ ] Chạy, đỏ. Cài đặt. Chạy, xanh. `pnpm --filter @adtrue/tokens build`.

### Task 2: `tailwindFindings` và AT-MIGRATE-02

**Files:** create `packages/lint/src/tailwind.ts`; modify `packages/lint/src/rules.ts` (thêm rule), `packages/lint/src/cli.ts` (gọi khi `--migrate`), `packages/lint/src/index.ts` (export); test `packages/lint/test/tailwind.test.ts`, `packages/lint/test/cli.test.ts`

**Interfaces:** `tailwindFindings(file: string, raw: string): Finding[]`, dùng `codeClassGroups` cùng cách quét `class=` của `migrate.ts`.

- [ ] Test (mỗi dòng là một `it`):
  - `text-gray-500` → AT-MIGRATE-02, fix chứa `text-text-muted`.
  - `bg-brand-500` → fix chứa `bg-primary`; `bg-error-50` → fix chứa `bg-danger-light`; `bg-white` → fix chứa `bg-surface`.
  - `dark:border-gray-800` → fix nói bỏ `dark:`.
  - `text-theme-sm`, `shadow-theme-xs`, `rounded-2xl` → báo.
  - Không báo: `bg-primary text-text-muted rounded-md text-sm shadow-sm text-center bg-transparent border-2 ring-2 rounded-full font-semibold hover:bg-primary-hover bg-primary/50 dark:bg-surface w-[37px]`.
  - Trong `cn("px-4", "text-gray-500")` → báo đúng dòng.
  - `scanFile` (không `--migrate`) không chứa AT-MIGRATE-02.
  - CLI: `check --migrate` trên file có `text-gray-500` → exit 1, có AT-MIGRATE-02; không có `--migrate` → exit 0.
- [ ] Chạy, đỏ. Cài đặt. `pnpm --filter @adtrue/lint build`, chạy, xanh.

### Task 3: Tài liệu, changeset, kiểm tra

- [ ] Recipe `tools/ai-gen/templates/recipes/nextjs-tailwind-v4.md`, mục Check: một dòng về `check --migrate`. Thêm test trong `tools/ai-gen/test/recipes.test.ts` (chứa `AT-MIGRATE-02`). Chạy `pnpm ai`.
- [ ] `.changeset/tailwind-migrate.md` (minor).
- [ ] `pnpm check` xanh.
