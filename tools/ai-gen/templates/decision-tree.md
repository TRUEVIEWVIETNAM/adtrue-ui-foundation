# Choosing a component

Answer the questions top to bottom; each leaf links to the component file.

## Nothing fits

- No component, pattern or screen matches the view → read [foundations/principles.md](./foundations/principles.md), then the closest file in `ui-patterns/` or `scenarios/` (listed in llms.txt); compose only existing classes and tokens, then run `adtrue-ui check`.

## Picking a value

- Exactly one of 2–5 options, all visible → [radio](./components/radio.md); as a compact view switch → [segmented](./components/segmented.md)
- Exactly one of 5–15 options → [select](./components/select.md)
- Exactly one of many options, or the user needs to type to find it (Mantine: Autocomplete) → [combobox](./components/combobox.md)
- A few short values picked in a form, shown as rounded chips → [chip](./components/chip.md)
- Fill one or two form fields with a common value (7 ngày tới, Sáng, T2–T6) → [preset](./components/preset.md); people can still edit the fields
- Several independent on/off choices → [checkbox](./components/checkbox.md)
- Several values from a long list → [multi-select](./components/multi-select.md)
- An on/off setting that applies immediately → [switch](./components/switch.md)
- A number in a range (volume, brightness) → [slider](./components/slider.md); a from–to range → [range-slider](./components/range-slider.md)
- An exact number (quantity, budget) → [number-input](./components/number-input.md)
- A date → [date-picker](./components/date-picker.md); a period → [date-range-picker](./components/date-range-picker.md); a time → [time-picker](./components/time-picker.md); a date and time → [date-time-picker](./components/date-time-picker.md); a month → [month-picker](./components/month-picker.md)
- Files → [file-upload](./components/file-upload.md)
- Free text: one line → [input](./components/input.md); several lines → [textarea](./components/textarea.md); every control gets a [form-field](./components/form-field.md)
- A password → [password-input](./components/password-input.md); a one-time code → [pin-input](./components/pin-input.md); free-form keywords → [tags-input](./components/tags-input.md)
- Related fields of a long form → [fieldset](./components/fieldset.md)
- Filtering a list or page by text → [search](./components/search.md)

## Triggering actions

- The main action of a view → [button](./components/button.md) with `at-btn--filled` (one per view)
- A familiar secondary action shown as an icon → [icon-button](./components/icon-button.md) (+ [tooltip](./components/tooltip.md) if not obvious)
- A few related actions → [button-group](./components/button-group.md); many actions on one item → [dropdown-menu](./components/dropdown-menu.md)
- Jumping anywhere by keyboard → [command-palette](./components/command-palette.md)

## Showing data

- Many items with several attributes → [table](./components/table.md)
- A short list of items → [list](./components/list.md)
- Details of one item → [description-list](./components/description-list.md)
- A titled block of content → [card](./components/card.md)
- Headline metrics → [stat-strip](./components/stat-strip.md); a rate as a circle → [ring-progress](./components/ring-progress.md); an icon marking a kind of content → [theme-icon](./components/theme-icon.md)
- A chart → [chart](./components/chart.md)
- Events over time → [timeline](./components/timeline.md)
- A hierarchy (regions, folders) → [tree](./components/tree.md)
- Media previews → [media-thumb](./components/media-thumb.md)
- A person → [avatar](./components/avatar.md); a count or dot on its corner → [indicator](./components/indicator.md)
- Collapsible sections (FAQ, advanced settings) → [accordion](./components/accordion.md); long text cut with "Xem thêm" → [spoiler](./components/spoiler.md)
- A keyboard shortcut → [kbd](./components/kbd.md)
- A status next to an item → [status-dot](./components/status-dot.md); a short category or state label → [badge](./components/badge.md); a removable filter or selected value → [tag](./components/tag.md)

## Navigating

- Main app navigation → [app-shell](./components/app-shell.md) with [sidebar](./components/sidebar.md) and [topbar](./components/topbar.md)
- Where am I → [breadcrumb](./components/breadcrumb.md); page title and actions → [page-header](./components/page-header.md)
- Sibling sections of one item → [tabs](./components/tabs.md); never for a range or a filter
- A range or a view of the same data (7 / 14 / 30 ngày, Ngày / Tuần / Tháng) → [segmented](./components/segmented.md)
- One filter of a list, each choice with its count (Tất cả 22 · Mất kết nối 20) → [quick-filter](./components/quick-filter.md)
- Pick one slot of a schedule to view (06:00–12:00, 12:00–18:00): up to 5 → [segmented](./components/segmented.md), more → [quick-filter](./components/quick-filter.md) (one swipeable row on phones)
- The sections of one long page or form (settings) → [section-nav](./components/section-nav.md)
- Steps of a process → [stepper](./components/stepper.md)
- Server-paged lists → [pagination](./components/pagination.md)

## Telling the user something

- Result of an action, briefly → [toast](./components/toast.md)
- A message that stays in the page → [alert](./components/alert.md); a notice card with icon, title and close (sync result, background job) → [notification](./components/notification.md)
- Ask before an irreversible action → [confirm](./components/confirm.md)
- A short task without leaving the page → [dialog](./components/dialog.md); details or quick edit beside a list → [drawer](./components/drawer.md)
- Small floating content (filters, quick details) → [popover](./components/popover.md); details on hovering a link → [hover-card](./components/hover-card.md)
- Loading: inside a button → busy [button](./components/button.md); a region's first load → [skeleton](./components/skeleton.md); an unknown short wait → [spinner](./components/spinner.md); a region reloading → [loading-overlay](./components/loading-overlay.md); known progress → [progress](./components/progress.md)
- Nothing to show yet → [empty-state](./components/empty-state.md); 403 / 404 / 500 → [result](./components/result.md) with `at-result__code`

## Building an AI assistant UI

- The conversation itself (page, or a panel opened from any page) → [chat](./components/chat.md); with a topbar, a topbar button opens `at-shell__panel` ([app-shell](./components/app-shell.md)); when it must stay in reach while scrolling or there is no topbar, `.at-chat__launcher` opens a [drawer](./components/drawer.md). The only floating button is `at-chat__launcher`, one per page
- One turn of the conversation → [message](./components/message.md) (`--user`, `--assistant`, `--system`; `data-state="streaming"` while the answer arrives)
- Markdown the model wrote → [prose](./components/prose.md); code in an answer → [code-block](./components/code-block.md)
- Showing what the assistant did (queries, exports, commands) → [tool-call](./components/tool-call.md)
- A file the user attaches → [attachment](./components/attachment.md); a file the assistant produced → [file-card](./components/file-card.md)
- A change the assistant wants to make (needs a human yes) → [proposal](./components/proposal.md)
- Where the user types (Enter sends, Stop, "/" commands) → [composer](./components/composer.md)
- Quick prompts → [suggestions](./components/suggestions.md); thumbs up / down → [feedback](./components/feedback.md); past conversations → [conversation-list](./components/conversation-list.md)

## Signing in

- Sign-in, password reset, company choice before the app → [auth-layout](./components/auth-layout.md) (navy brand panel + form), never the app shell

## Laying out a page

- Page width and side padding → [container](./components/container.md)
- Columns of cards → [grid](./components/grid.md) (`at-grid--dense` for thumbnails); evenly spaced items → [stack](./components/stack.md); a separating line → [divider](./components/divider.md)
