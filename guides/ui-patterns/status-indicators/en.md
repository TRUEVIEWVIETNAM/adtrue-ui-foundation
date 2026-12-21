## Intent

A screen in a mall goes offline, a campaign waits for approval, a sync runs in the background. People act on these statuses, so each one must look the same on every screen and be readable without colour. This page says which component shows which kind of status, and fixes AdTRUE's standard statuses with their colour and icon.

## Anatomy

| Status of… | Component | Example |
|---|---|---|
| A system, always changing (a screen online or offline) | [Status dot](/components/status-dot/) `at-status` | "Đang phát", "Mất kết nối 3 giờ" |
| A record, changed by people (a campaign, a schedule) | [Badge](/components/badge/) `at-badge` | "Chờ duyệt", "Đã lên lịch" |
| The whole page or a group of records | [Alert](/components/alert/) `at-alert` | "3 màn hình đang mất kết nối" |
| One action the person just started | [Inline loading](/components/inline-loading/) `at-inline-loading` | "Đang đồng bộ…", "Đã lưu lúc 14:30" |

### AdTRUE standard statuses

| Status | Colour | Tabler icon | Component |
|---|---|---|---|
| "Đang phát" | success | `player-play` | status dot (screen), badge (campaign) |
| "Tạm dừng" | gray (status dot: neutral) | `player-pause` | status dot, badge |
| "Lỗi phát" | danger | `alert-circle` | status dot, badge |
| "Mất kết nối" | danger | `wifi-off` | status dot |
| "Nháp" | gray | `pencil` | badge |
| "Chờ duyệt" | warning | `clock` | badge |
| "Đã duyệt" | info | `circle-check` | badge |
| "Từ chối" | danger | `x` | badge |
| "Đã lên lịch" | info | `calendar-time` | badge |
| "Kết thúc" | gray | `player-stop` | badge |

The text is the status name above, word for word; add a detail after it when it helps ("Mất kết nối 3 giờ"). The icon is optional on a badge and used when the status stands alone (a detail page header).

## Rules

- **Never rely on colour alone: every status has its text, an icon is extra.** About 1 in 12 men cannot tell the green dot from the red one.
- **Use the standard table above; the same status has the same colour and name on every screen.** People learn "warning = waiting for someone" once and read it everywhere.
- **At most 5 status colours on one screen** (success, warning, danger, info, gray). More colours stop meaning anything; primary is for actions and the selected item, never for a status.
- **Pick the component by what the status belongs to.** A badge on a screen that goes offline every few minutes would be a record status that is not one; a status dot for "Chờ duyệt" hides that someone has to act.
- **A status that needs action says what to do or links to it.** "Mất kết nối" in an alert links to the screens.
- **Statuses that change while the page is open are announced politely.** Inline loading has `role="status"`; a status dot that updates live sits in an `aria-live="polite"` region.

## Do and don't

<!-- example: screen-status -->

<!-- example: record-badges -->

<!-- example: page-alert -->

<!-- example: inline-progress -->

<!-- example: color-only -->

<!-- example: off-standard -->

## Accessibility

- The status text is real text, not only a colour or an icon; the dot and the icon are `aria-hidden`.
- Colour pairs reach WCAG AA: the light badge and status text 4.5:1, the dot 3:1 against the surface.
- Live changes use `role="status"` or an `aria-live="polite"` region; do not announce every heartbeat of a screen, only changes people act on.

## Extending

- **A new status:** first check that none of the ten above fits. If it is truly new, pick one of the five colours by meaning (success done or running, warning waiting, danger failed, info planned, gray inactive), a Tabler icon, and add it to this table before it ships.
- **A status with progress** (uploading 40%): use [Progress](/components/progress/) next to the badge, not a new colour.
- **Statuses in charts:** use the same colour per status as here, so a red bar and a red badge mean the same thing.
