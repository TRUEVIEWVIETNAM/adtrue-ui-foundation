---
"@adtrue/lint": minor
---

Góp ý AdTRUE Cloud đợt 2, nhóm E:

- `adtrue-ui icons build (--names a,b | --scan <paths>) --out <file>`: sprite riêng của dự án (`#at-icon-<tên>`, nét 1.5) từ `@tabler/icons` mà dự án tự cài; `--scan` gom `#at-icon-…` và tên Tabler thay cho icon cũ. AT-ICON-01 giờ chỉ kiểm tra tham chiếu tới `sprite.svg` của AdTRUE UI (hoặc `#at-icon-…` trong cùng trang).
- `adtrue-ui fix --tokens <paths> [--write]`: thay px, hex và `var(--adtrue-*)` khớp chính xác một token trong file CSS / SCSS; giá trị gần đúng chỉ được báo token gần nhất.
