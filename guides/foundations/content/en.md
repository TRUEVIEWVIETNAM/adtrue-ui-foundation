## Intent

Words are most of an interface: labels, buttons, messages, numbers. AdTRUE products are used in Vietnamese by people who read budgets, play counts and schedules all day, so the text must be short, consistent and unambiguous. This page fixes the voice and the formats; any screen that follows them reads like the rest of AdTRUE, whoever wrote it.

## Rules

- **Do not use pronouns: no "bạn", no "quý khách".** The interface speaks to everyone in a company at once, and pronouns either sound too casual or too formal; a plain instruction ("Nhập email") is clear and polite.
- **Write buttons as verbs: "Lưu", "Tạo chiến dịch", "Xoá màn hình".** The label should say exactly what happens on click, so people can act without reading the rest of the screen.
- **Make error messages say what to do: "Nhập email", "Chọn ít nhất một màn hình".** People need the fix, not a verdict; skip "Lỗi!", exclamation marks and blame.
- **Write numbers as `1.234.567`, with a decimal comma (`98,5`).** This is what `Intl` vi-VN prints (and what `@adtrue/js` uses), so typed and generated numbers match.
- **Write dates as `dd/mm/yyyy` (`01/12/2026`).** The pickers use the same format, and day-first is how Vietnamese readers read dates.
- **Write money as `1.234.567 ₫`: the symbol after the number, with a space.** This is the output of `Intl` vi-VN; never `₫1,234,567` or `VND 1.234.567`.
- **Write time in 24h: `14:30`.** Schedules for screens run around the clock, and AM/PM is easy to misread.
- **Use relative time ("5 phút trước") only within the last 24 hours, then the date.** "3 tuần trước" forces people to count back; after a day the exact date is more useful.
- **Use sentence case: capitalise only the first word and proper names ("Tạo chiến dịch", "Thư viện media").** Title Case is an English habit that looks shouty in Vietnamese.
- **Put a space between a number and its unit ("24,6 MB", "15 giây", "1920 × 1080"); percent sticks to the number ("98,5%").** It matches `Intl` vi-VN output and keeps every table column aligned the same way.
- **Keep links in running text underlined; in tables and lists underline them only on hover.** Color alone does not mark a link (WCAG 1.4.1), while a table full of underlines is hard to scan. Inside `.at-root` every link without an `at-` class, including links that carry only a host class (Drupal's `active`), takes `--at-color-link`.

## Do and don't

### Buttons

<!-- example: button-verbs -->
<!-- example: button-wordy -->

### Numbers, money, dates, times

Every value below follows the convention: number `1.234.567`, money `1.234.567 ₫`, decimal `98,5%`, date and time `01/12/2026 14:30`, unit `24,6 MB`, relative time within 24 hours.

<!-- example: formatted-values -->
<!-- example: formatted-mixed -->

### Error messages

<!-- example: error-action -->
<!-- example: error-blame -->

### Links

A link inside running text stays underlined: the link colour is less than 3:1 against body text, so colour alone cannot mark it (WCAG 1.4.1). Links in table cells and lists are not underlined until hover, because their position already says they can be opened. A link with an `at-` class styles itself; a link with only the project's own class takes the project's style, since AdTRUE UI's link rules have specificity 0 and never override it.

## Extending

**Format in code, not by hand.** Use `Intl.NumberFormat("vi-VN")` for numbers, `Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })` for money and `Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })` for dates (without these options it prints `1/12/2026`, not `01/12/2026`); write the time after the date yourself (`01/12/2026 14:30`), because the `dateStyle` / `timeStyle` options put the time first; the components of `@adtrue/js` use the same formats inside, but the package has no public formatting helper yet. `Intl` puts a non-breaking space between the number and `₫`, which keeps the symbol on the same line; keep it when you copy the output. On a server stack (Go, PHP) produce the same strings: dots for thousands, comma for decimals, symbol after.

**New text.** For an empty state, write what is missing and the next step ("Chưa có playlist. Tạo playlist đầu tiên."). For a confirmation, name the object and the consequence ("Xoá màn hình LED 01? Lịch phát của màn hình sẽ bị huỷ."). For a success message, say what was done in the past tense ("Đã lưu playlist"). Keep labels to a few words; put explanations in the field hint, not the label.

**Units.** Use the short forms people already know: MB, GB, px, "giây", "phút", "giờ". In tables, put the unit in the column header ("Thời lượng (giây)") and keep the cells numeric, so numbers stay right-aligned (`at-table__num`).

**English words.** Keep product terms that users say in English (playlist, media, DOOH, CTR) and component names in the docs; translate everything else. Do not mix English and Vietnamese labels on one screen.

**AI-generated content.** Put an [AI label](/components/ai-label/) right where the content appears (the title of a summary, the label of a field the AI filled in), not in one note at the bottom of the page. The explanation says exactly what the AI did and from which data ("Tóm tắt từ số liệu lượt phát 24/11–30/11/2026"), with a reminder to check it. Do not put "AI" in the title ("Tóm tắt AI") instead of the label: a title cannot open an explanation, and screen readers do not learn the content was machine-made.
