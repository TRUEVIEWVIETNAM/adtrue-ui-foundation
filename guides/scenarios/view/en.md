## Intent

Viewing is looking at one record closely: a campaign, a screen, a playlist. People come with a question ("is this campaign on track?", "why is this screen silent?") and should find the answer near the top without scrolling. The detail page orders information by how often it is needed: identity and status, then key figures, then trends, then the details and history.

## Flow

1. The person opens the record from a list, a search result or a notification link.
2. The [Page header](/components/page-header/) answers "what is this and is it OK?": the name as h1, status as dot plus text, the code and owner, and the record's actions in one "Thao tác" menu.
3. A [Stat strip](/components/stat-strip/) shows the three or four figures that answer the main question, each with its total or comparison.
4. Below, a [Chart frame](/components/chart/) shows the trend, with its takeaway written in text.
5. Then the details people check less often: schedule, attributes in a [Description list](/components/description-list/), history in a [Timeline](/components/timeline/). If there is a lot, split it into [Tabs](/components/tabs/) that are links.
6. From here the person edits, exports or stops the record through the action menu.

## Rules

- **Put identity and status first.** People must confirm they are on the right record and whether it needs attention before reading anything else.
- **Give every figure its context.** "38.420 / 120.000" or "+0,4 điểm so với tuần trước" says whether a number is good; a bare number does not.
- **Format values for people, not machines.** `1.234.567 ₫`, `dd/mm/yyyy`, `14:30` and translated statuses are read at a glance; raw API values are misread.
- **Write the chart's takeaway in text.** The text serves screen reader users and anyone who needs the exact figure.
- **Keep record actions in one menu.** A row of buttons competes with the content, and the destructive action belongs last in the menu, as in [Delete](/scenarios/delete/).
- **Show at most four headline figures.** More than four and nothing stands out; move the rest into the details.

## Do and don't

<!-- example: stats-with-context -->

<!-- example: chart-summary -->

<!-- example: chart-no-text -->

<!-- example: raw-values -->

## Accessibility

- One h1 (the record name); each card has an h2 (`at-card__title`, `at-chart__title`) linked with `aria-labelledby`, so the page reads as an outline.
- Status is dot plus text, never colour alone; stat deltas say the direction in words ("+0,4 điểm", "2 offline").
- `at-chart__canvas` has `role="img"` and an `aria-label` with the takeaway; the SVG inside is `aria-hidden`. When people need every value, add a visually hidden table or a link to the data.
- Tables keep a `caption` (it can be `at-sr-only`) and `data-label` on every cell, so they become labelled cards on phones.
- Tabs are links (`href="?tab=…"`) and work without JavaScript; the tab list has an `aria-label`.

## Extending

- **Order by the question:** for a campaign, delivery against plan; for a screen, online status and last sync; for a playlist, where it plays. The stat strip shows the answer, not every number you have.
- **Several sections:** use a two-column `at-grid at-grid--cols-2` of cards for short attribute groups, and tabs once the page needs more than about two screens of scrolling.
- **Live values:** a value that refreshes (screens online) says when it was measured ("lúc 14:30"); use relative time ("5 phút trước") only within the last 24 hours.
- **Missing data:** a figure that cannot be computed yet shows "Chưa có dữ liệu" in the stat value, not 0, because 0 is a real answer. A chart with no data uses `at-chart__empty`.
- **Chart colours:** use `at-chart-series-1` … `8` in order and name each series in the legend; do not pick colours by hand.

Do not invent KPI tiles, coloured cards or a gradient header. The stat strip is flat with dividers; emphasis comes from type size, not colour.

## AdTRUE example

Campaign detail. The header says which campaign and that it is running; four figures answer "is it on track?"; the chart shows the week's trend with a written takeaway; the play schedule lists time slots, days and screen groups.

<!-- example: campaign-detail -->
