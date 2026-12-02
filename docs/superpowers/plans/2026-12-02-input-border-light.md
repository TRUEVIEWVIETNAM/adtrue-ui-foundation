# Input border light Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Viền nghỉ của ô nhập nhạt như Mantine: `--at-color-border-input` sáng `#d4d4d8`, tối `#3f3f46`.

**Architecture:** Chỉ đổi một token ngữ nghĩa; mọi component đã đọc token này nên tự đổi theo. Nới test 3:1 cho riêng token này, ghi ngoại lệ vào AGENTS.md và spec Mantine.

**Tech Stack:** DTCG tokens JSON, Vitest, `pnpm ai`.

**Spec:** `docs/superpowers/specs/2026-12-02-input-border-light-design.md`

## Global Constraints
- Biến CSS tiền tố `--at-`. File trong `ai/` chỉ sinh bằng `pnpm ai`.
- Hover (`border-strong`), focus, lỗi giữ nguyên; checkbox/radio/switch không đổi.
- `pnpm check` phải xanh. Không commit khi chưa được yêu cầu.

## Review Focus
- Chế độ tối: `border-input` tối phải đổi thành `#3f3f46`, không còn `neutral-500`. Test ghim cả hai chế độ.
- `border-strong` vẫn ≥3:1 (test hiện có giữ nguyên).
- Checkbox/radio không dùng `border-input` (đã kiểm tra bằng grep, không cần test mới).

---

### Task 1: Token `border-input` nhạt

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (`border-input`)
- Test: `packages/tokens/test/values.test.ts`
- Modify: `AGENTS.md` (dòng WCAG), `docs/superpowers/specs/2026-12-01-mantine-style-design.md:260`
- Create: `.changeset/input-border-light.md` (`@adtrue/tokens`: patch)

- [ ] **Step 1:** Trong `values.test.ts` thêm `it("border-input is Mantine-light")`: `get("color-border-input").light === "#d4d4d8"`, `.dark === "#3f3f46"`. Bỏ `["border-input", "surface"]` khỏi `graphicPairs`.
- [ ] **Step 2:** `pnpm vitest run packages/tokens/test/values.test.ts`, chờ FAIL ở test mới.
- [ ] **Step 3:** Token: `$value` `{color.neutral.300}`, `dark` `{color.neutral.700}`, `usage` theo spec.
- [ ] **Step 4:** Chạy lại test, chờ PASS.
- [ ] **Step 5:** Sửa AGENTS.md, spec Mantine, thêm changeset.
- [ ] **Step 6:** `pnpm ai` rồi `pnpm check`, chờ xanh.
