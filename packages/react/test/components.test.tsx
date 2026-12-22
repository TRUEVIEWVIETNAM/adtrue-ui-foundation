// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { Preset, PresetItem, SwatchPicker, SectionNav, SectionNavLink, QuickFilter, QuickFilterItem, QuickFilterMore, DropdownMenu, MenuItem, AppShell, AppShellMain, AppShellSidebar, AppShellTopbar, Avatar, Card, NumberInput, PasswordInput, PinInput, TagsInput, IconButton, Alert, Badge, Tag, Button, Tabs, MultiSelect, Checkbox, CheckboxGroup, CommandPalette, Confirm, DataTable, DatePicker, DateRangePicker, DateTimePicker, MonthPicker, SegmentedControl, Grid, Progress, ListBodyLink, FormActions, Metric, Chip, ChipButton, ChipGroup, ChipLink, Fieldset, RangeSlider, ThemeIcon, Indicator, RingProgress, Kbd, Notification, LoadingOverlay, HoverCard, Pagination, paginationItems, FormField, FormFieldControl, FormFieldError, FormFieldHint, Input, Sidebar, SidebarFooter, SidebarLogoMark, SidebarToggle, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, TableSelectAll, TableSelectRow, TableSub, Topbar, TopbarAccount, TopbarCrumb, TopbarSep, TopbarCurrent, TopbarMenu, TopbarSearch, Stack, AuthTile, AuthHeadline, AuthEyebrow, AuthLegal, AuthRow, AuthNote, AuthShowcase, AuthDesc, InputAction, MediaThumb, Link, Text, InlineLoading, Result, InlineEdit, Transfer, TreeSelect, Cascader, Splitter, SplitterPane, AppShell, AppShellPanel, TopbarPanelToggle, TableSummary, TableExpandCell, TableDetailRow, DataTable, Table, TableColumnToggle, TableColumnsReset, EventCalendar } from "../src";
import type { InputProps } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode) {
  const el = document.createElement("div");
  document.body.append(el);
  const root = createRoot(el);
  act(() => root.render(node));
  return { el, root };
}

describe("component behaviour", () => {
  it("Stack align=end adds at-stack--align-end", () => {
    const html = renderToStaticMarkup(<Stack direction="row" align="end" />);
    expect(html).toContain("at-stack--align-end");
    expect(html).not.toContain("at-stack--center");
  });
  it("Button loading is announced", () => {
    const html = renderToStaticMarkup(<Button loading>Đang lưu</Button>);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('type="button"');
  });

  it("FormField wires aria-describedby to hint and error", () => {
    const html = renderToStaticMarkup(
      <FormField>
        <FormFieldControl><Input id="x" invalid aria-describedby="x-h x-e" /></FormFieldControl>
        <FormFieldHint id="x-h">Gợi ý</FormFieldHint>
        <FormFieldError id="x-e">Lỗi</FormFieldError>
      </FormField>,
    );
    expect(html).toContain('aria-describedby="x-h x-e"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('id="x-e"');
  });

  it("Checkbox indeterminate sets the DOM property and follows updates", () => {
    const { el, root } = mount(<Checkbox aria-label="Chọn tất cả" indeterminate />);
    const input = el.querySelector("input")!;
    expect(input.indeterminate).toBe(true);
    act(() => root.render(<Checkbox aria-label="Chọn tất cả" indeterminate={false} />));
    expect(input.indeterminate).toBe(false);
  });

  it("DataTable emits selected row ids", () => {
    const spy = vi.fn();
    const { el } = mount(
      <DataTable onSelectionChange={spy}>
        <Table>
          <TableHead><TableRow><TableHeaderCell kind="select"><TableSelectAll label="Tất cả" /></TableHeaderCell></TableRow></TableHead>
          <TableBody>
            <TableRow id="r1"><TableCell kind="select" label="Chọn"><TableSelectRow label="Chọn 1" /></TableCell></TableRow>
            <TableRow id="r2"><TableCell kind="select" label="Chọn"><TableSelectRow label="Chọn 2" /></TableCell></TableRow>
          </TableBody>
        </Table>
      </DataTable>,
    );
    const box = el.querySelectorAll<HTMLInputElement>("[data-at-select-row]")[1];
    act(() => {
      box.checked = true;
      box.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(spy).toHaveBeenLastCalledWith(["r2"]);
  });

  it("DataTable clientSort sets data-at-sort=client; onSortChange wins", () => {
    expect(renderToStaticMarkup(<DataTable clientSort />)).toContain('data-at-sort="client"');
    expect(renderToStaticMarkup(<DataTable clientSort onSortChange={() => {}} />)).toContain('data-at-sort="external"');
    expect(renderToStaticMarkup(<DataTable />)).not.toContain("data-at-sort");
  });


  it("Table stickyLastCol adds at-table--sticky-last-col", () => {
    expect(renderToStaticMarkup(<Table stickyLastCol />)).toContain("at-table--sticky-last-col");
  });

  it("Table sort header without JS keeps the href", () => {
    const html = renderToStaticMarkup(<TableHeaderCell column="name" sort="none" sortHref="?sort=name">Tên</TableHeaderCell>);
    expect(html).toContain('href="?sort=name"');
    expect(html).toContain('aria-sort="none"');
    expect(html).toContain('scope="col"');
  });

  it("paginationItems: 1 … p p+1 … last, no duplicate pages", () => {
    expect(paginationItems(3, 12)).toEqual([1, "…", 3, 4, "…", 12]);
    expect(paginationItems(1, 12)).toEqual([1, 2, "…", 12]);
    expect(paginationItems(2, 3)).toEqual([1, 2, 3]);
    expect(paginationItems(12, 12)).toEqual([1, "…", 12]);
    const html = renderToStaticMarkup(<Pagination aria-label="Phân trang" page={3} count={12} />);
    expect(html.match(/at-pagination__ellipsis/g)).toHaveLength(2);
    expect(html).toContain('aria-current="page"');
  });

  it("CommandPalette items prop renders the JSON script", () => {
    const items = [{ group: "Trang", label: "Tổng quan", href: "#a" }];
    const html = renderToStaticMarkup(<CommandPalette id="c" items={items} searchHref="search" triggerLabel="Tìm" />);
    expect(html).toContain(`<script type="application/json" data-at-command-items="">${JSON.stringify(items)}</script>`);
    expect(html).toContain('href="search"');
  });
});

describe("Confirm cancelHref", () => {
  it("Confirm cancelHref renders Cancel as a link", () => {
    const html = renderToStaticMarkup(<Confirm id="c" inline cancelHref="#" title="T" description="D" confirmLabel="Xoá" />);
    expect(html).toContain('<a class="at-btn" href="#">Huỷ</a>');
    expect(html).not.toContain("data-at-dialog-close");
  });
  it("without cancelHref, Cancel still closes the dialog", () => {
    const html = renderToStaticMarkup(<Confirm id="c" title="T" description="D" confirmLabel="Xoá" />);
    expect(html).toContain("data-at-dialog-close");
  });
});

describe("SwatchPicker (78)", () => {
  it("fieldset, legend, one named radio per colour", () => {
    const html = renderToStaticMarkup(
      <SwatchPicker legend="Màu nhóm" name="color" defaultValue="1" options={[{ value: "1", label: "Tím", color: "var(--at-color-category-1)" }, { value: "2", label: "Xanh dương", color: "var(--at-color-category-2)" }]} />,
    );
    expect(html).toContain('<fieldset class="at-swatch"><legend class="at-swatch__legend">Màu nhóm</legend>');
    expect(html).toContain('<label class="at-swatch__item" style="--at-swatch:var(--at-color-category-1)"><input class="at-swatch__input" type="radio" name="color" checked="" value="1"/><span class="at-swatch__label">Tím</span></label>');
    expect(html).toContain('value="2"/><span class="at-swatch__label">Xanh dương</span>');
  });

  it("labelled modifier", () => {
    expect(renderToStaticMarkup(<SwatchPicker legend="Màu" name="c" labelled options={[]} />)).toContain('class="at-swatch at-swatch--labelled"');
  });
});

describe("SectionNav (76)", () => {
  it("nav with a name, links, aria-current=true on the current one", () => {
    const html = renderToStaticMarkup(
      <SectionNav label="Cài đặt màn hình">
        <SectionNavLink href="#general" current>Chung</SectionNavLink>
        <SectionNavLink href="#display">Hiển thị</SectionNavLink>
      </SectionNav>,
    );
    expect(html).toBe('<nav class="at-section-nav" aria-label="Cài đặt màn hình" data-at-section-nav=""><a class="at-section-nav__link" aria-current="true" href="#general">Chung</a><a class="at-section-nav__link" href="#display">Hiển thị</a></nav>');
  });
});

describe("QuickFilter", () => {
  it("nav form: links, aria-current, count with its unit for screen readers, tone", () => {
    const html = renderToStaticMarkup(
      <QuickFilter label="Loại sự cố">
        <QuickFilterItem href="?kind=" current count={22}>Tất cả</QuickFilterItem>
        <QuickFilterItem href="?kind=offline" count={20} countLabel="sự cố" tone="danger">Mất kết nối</QuickFilterItem>
        <QuickFilterItem href="?kind=flapping" count={0} empty>Mạng chập chờn</QuickFilterItem>
      </QuickFilter>,
    );
    expect(html).toContain('<nav class="at-quick-filter" aria-label="Loại sự cố" data-at-quick-filter=""><div class="at-quick-filter__list">');
    expect(html).toContain('<a class="at-quick-filter__item" aria-current="page" href="?kind=">Tất cả<span class="at-quick-filter__count">22</span></a>');
    expect(html).toContain('<a class="at-quick-filter__item at-quick-filter__item--danger" href="?kind=offline">Mất kết nối<span class="at-quick-filter__count">20<span class="at-sr-only"> sự cố</span></span></a>');
    expect(html).toContain('class="at-quick-filter__item at-quick-filter__item--empty"');
  });

  it("group form: buttons with aria-pressed and data-value; size and scroll modifiers", () => {
    const html = renderToStaticMarkup(
      <QuickFilter label="Trạng thái" as="group" size="sm" scroll>
        <QuickFilterItem value="all" pressed count={5}>Tất cả</QuickFilterItem>
        <QuickFilterItem value="on" count={3}>Online</QuickFilterItem>
      </QuickFilter>,
    );
    expect(html).toContain('<div class="at-quick-filter at-quick-filter--sm at-quick-filter--scroll" role="group" aria-label="Trạng thái" data-at-quick-filter="">');
    expect(html).toContain('<button class="at-quick-filter__item" type="button" aria-pressed="true" data-value="all">');
    expect(html).toContain('aria-pressed="false" data-value="on"');
  });

  it("more: a menu whose trigger is an item", () => {
    const html = renderToStaticMarkup(
      <QuickFilterMore label="Thêm" menuLabel="Loại sự cố khác" count={5}>
        <MenuItem href="?kind=x">Sai giờ</MenuItem>
      </QuickFilterMore>,
    );
    expect(html).toContain('<details class="at-menu at-quick-filter__more" data-at-menu="">');
    expect(html).toContain('<summary class="at-menu__trigger at-quick-filter__item" aria-haspopup="menu">Thêm<span class="at-quick-filter__count">5</span></summary>');
    expect(html).toContain('<div class="at-menu__content" role="menu" aria-label="Loại sự cố khác">');
  });
});

describe("Pagination align (73)", () => {
  it("align=start adds the modifier; the default adds none", () => {
    expect(renderToStaticMarkup(<Pagination aria-label="Phân trang" page={2} count={5} align="start" />)).toContain('class="at-pagination at-pagination--start"');
    expect(renderToStaticMarkup(<Pagination aria-label="Phân trang" page={2} count={5} />)).toContain('class="at-pagination"');
  });
});

describe("Pagination on the first and last page", () => {
  it("page 1 renders an inert previous control, not a link", () => {
    const html = renderToStaticMarkup(<Pagination aria-label="Phân trang" page={1} count={5} hrefFor={(p) => `/screens?q=LED&page=${p}`} />);
    expect(html).toContain('<span class="at-pagination__prev" aria-hidden="true">');
    expect(html).not.toMatch(/<a [^>]*class="at-pagination__prev"/);
    expect(html).toMatch(/<a [^>]*class="at-pagination__next"[^>]*href="\/screens\?q=LED&amp;page=2"/);
  });

  it("the last page renders an inert next control", () => {
    const html = renderToStaticMarkup(<Pagination aria-label="Phân trang" page={5} count={5} />);
    expect(html).toContain('<span class="at-pagination__next" aria-hidden="true">');
    expect(html).not.toMatch(/<a [^>]*class="at-pagination__next"/);
  });
});

describe("date pickers work before JavaScript runs", () => {
  it("DatePicker server markup submits ISO from a native date input", () => {
    const html = renderToStaticMarkup(<DatePicker id="d" name="start" defaultValue="2026-11-30" />);
    expect(html).toMatch(/<input class="at-input at-datepicker__input" id="d" type="date" name="start" value="2026-11-30"/);
    expect(html).toMatch(/<input type="hidden" data-at-iso="d" value="2026-11-30"\/>/);
  });

  it("DateTimePicker/MonthPicker server markup submits ISO without JS", () => {
    const dt = renderToStaticMarkup(<DateTimePicker id="t" name="at" defaultValue="2026-12-01T09:30" />);
    expect(dt).toMatch(/<input class="at-input at-datetimepicker__input" id="t" type="datetime-local" name="at" value="2026-12-01T09:30"/);
    expect(dt).toMatch(/<input type="hidden" data-at-iso="t" value="2026-12-01T09:30"\/>/);
    const mp = renderToStaticMarkup(<MonthPicker id="m" name="month" defaultValue="2026-12" />);
    expect(mp).toMatch(/<input class="at-input at-monthpicker__input" id="m" type="month" placeholder="yyyy-mm" pattern="\[0-9\]\{4\}-\[0-9\]\{2\}" name="month" value="2026-12"/);
    expect(mp).toMatch(/<input type="hidden" data-at-iso="m" value="2026-12"\/>/);
  });

  it("DateRangePicker server markup submits ISO from two native date inputs", () => {
    const html = renderToStaticMarkup(<DateRangePicker id="r" legend="Khoảng ngày" defaultValue={{ from: "2026-12-01", to: "2026-12-31" }} />);
    expect(html).toMatch(/id="r-from" type="date" name="from" value="2026-12-01"/);
    expect(html).toMatch(/id="r-to" type="date" name="to" value="2026-12-31"/);
    expect(html).not.toMatch(/type="hidden" data-at-iso="r-from" name=/);
  });
});

describe("Chip, Fieldset, RangeSlider", () => {
  it("ChipButton and ChipLink render a toggle button and a current link", () => {
    const b = renderToStaticMarkup(<ChipButton pressed color="success">Online</ChipButton>);
    expect(b).toMatch(/^<span class="at-chip at-chip--success"><button type="button" class="at-chip__label" aria-pressed="true">/);
    expect(renderToStaticMarkup(<ChipButton>Offline</ChipButton>)).toContain('aria-pressed="false"');
    const a = renderToStaticMarkup(<ChipLink href="?type=video" current variant="light">Video</ChipLink>);
    expect(a).toMatch(/^<span class="at-chip at-chip--light"><a class="at-chip__label" href="\?type=video" aria-current="page">/);
    expect(renderToStaticMarkup(<ChipLink href="?type=image">Ảnh</ChipLink>)).not.toContain("aria-current");
  });

  it("SegmentedControl with hrefs renders links, aria-current on defaultIndex", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl label="Khoảng thời gian" defaultIndex={1} options={[{ label: "Ngày", href: "?range=day" }, { label: "Tuần", href: "?range=week" }]} />,
    );
    expect(html).toMatch(/^<nav class="at-segmented" aria-label="Khoảng thời gian">/);
    expect(html).toContain('<a class="at-segmented__label" href="?range=week" aria-current="page">Tuần</a>');
    expect(html).not.toContain("<input");
    expect(html.match(/aria-current/g)).toHaveLength(1);
  });

  it("Chip variant × color classes", () => {
    expect(renderToStaticMarkup(<Chip name="f" value="led">LED</Chip>)).toMatch(/^<label class="at-chip"><input class="at-chip__input" type="checkbox" name="f" value="led"\/><span class="at-chip__label">/);
    expect(renderToStaticMarkup(<Chip type="radio" variant="outline" color="success" size="lg" name="s" value="1">Bật</Chip>)).toMatch(/^<label class="at-chip at-chip--outline at-chip--success at-chip--lg"><input class="at-chip__input" type="radio"/);
    expect(renderToStaticMarkup(<ChipGroup legend="Loại"><Chip name="t" value="a">A</Chip></ChipGroup>)).toMatch(/^<fieldset class="at-chip__group"><legend class="at-chip__legend">Loại<\/legend><div class="at-chip__list"><label class="at-chip">/);
  });
  it("Fieldset variant", () => {
    expect(renderToStaticMarkup(<Fieldset legend="Thông tin">x</Fieldset>)).toBe('<fieldset class="at-fieldset"><legend class="at-fieldset__legend">Thông tin</legend>x</fieldset>');
    expect(renderToStaticMarkup(<Fieldset legend="L" variant="filled">x</Fieldset>)).toMatch(/class="at-fieldset at-fieldset--filled"/);
  });
  it("RangeSlider renders two named range inputs", () => {
    const html = renderToStaticMarkup(<RangeSlider legend="Giá" min={0} max={100} defaultValue={[20, 60]} nameFrom="min" nameTo="max" />);
    expect(html).toMatch(/<fieldset class="at-range-slider" data-at-range-slider="">/);
    expect(html).toMatch(/type="range" min="0" max="100" aria-label="Từ" name="min" value="20"/);
    expect(html).toMatch(/type="range" min="0" max="100" aria-label="Đến" name="max" value="60"/);
  });
});

describe("ThemeIcon, Indicator, RingProgress, Kbd", () => {
  it("ThemeIcon/Indicator variant × color classes", () => {
    expect(renderToStaticMarkup(<ThemeIcon icon="device-desktop" />)).toMatch(/^<span class="at-theme-icon" aria-hidden="true"><svg/);
    expect(renderToStaticMarkup(<ThemeIcon icon="check" variant="light" color="success" size="lg" radius="full" />)).toMatch(/^<span class="at-theme-icon at-theme-icon--light at-theme-icon--success at-theme-icon--lg at-theme-icon--round"/);
    expect(renderToStaticMarkup(<Indicator label={3} color="danger" position="bottom-start" labelText="3 thông báo mới"><span>x</span></Indicator>)).toBe('<span class="at-indicator at-indicator--danger at-indicator--bottom-start"><span>x</span><span class="at-indicator__dot" aria-hidden="true">3</span><span class="at-sr-only">3 thông báo mới</span></span>');
    expect(renderToStaticMarkup(<Indicator processing><span>x</span></Indicator>)).toMatch(/class="at-indicator at-indicator--processing"/);
    expect(renderToStaticMarkup(<Kbd size="sm">Ctrl</Kbd>)).toBe('<kbd class="at-kbd at-kbd--sm">Ctrl</kbd>');
  });
  it("RingProgress has role progressbar with aria-valuenow", () => {
    const html = renderToStaticMarkup(<RingProgress value={72} label="Đã phát" />);
    expect(html).toMatch(/^<div class="at-ring-progress" role="progressbar" aria-valuenow="72" aria-valuemin="0" aria-valuemax="100" aria-label="Đã phát"/);
    expect(html).toContain('stroke-dashoffset="95.00"');
    expect(html).toContain('<span class="at-ring-progress__label">72%</span>');
  });
});

describe("Notification, LoadingOverlay, HoverCard", () => {
  it("Notification danger uses role=alert", () => {
    const html = renderToStaticMarkup(<Notification color="danger" title="Lỗi đồng bộ" icon="alert-triangle">Không kết nối được màn hình.</Notification>);
    expect(html).toMatch(/^<div class="at-notification at-notification--danger" role="alert"><span class="at-theme-icon at-theme-icon--light at-theme-icon--danger at-theme-icon--round"/);
    expect(html).toContain('<p class="at-notification__title">Lỗi đồng bộ</p>');
    expect(html).toContain('<p class="at-notification__text">Không kết nối được màn hình.</p>');
    expect(renderToStaticMarkup(<Notification title="Đã lưu">x</Notification>)).toMatch(/^<div class="at-notification" role="status">/);
    expect(renderToStaticMarkup(<Notification title="T" withCloseButton>x</Notification>)).toContain('<button class="at-notification__close" type="button" aria-label="Đóng" data-at-js-only="" hidden="">');
    expect(renderToStaticMarkup(<Notification title="T" loading>x</Notification>)).toContain('class="at-spinner');
  });
  it("LoadingOverlay sets aria-busy only when visible", () => {
    expect(renderToStaticMarkup(<LoadingOverlay visible>x</LoadingOverlay>)).toMatch(/^<div class="at-loading-overlay" aria-busy="true">x<div class="at-loading-overlay__layer">/);
    expect(renderToStaticMarkup(<LoadingOverlay visible={false}>x</LoadingOverlay>)).toMatch(/^<div class="at-loading-overlay">x<div class="at-loading-overlay__layer">/);
  });
  it("HoverCard renders a link target and a hidden dropdown", () => {
    const html = renderToStaticMarkup(<HoverCard target={<a href="/screens/1">LED 01</a>} label="Thông tin LED 01">Chi tiết</HoverCard>);
    expect(html).toMatch(/^<span class="at-hover-card" data-at-hover-card="">/);
    expect(html).toContain('<div class="at-hover-card__dropdown" role="dialog" aria-label="Thông tin LED 01" hidden="">Chi tiết</div>');
  });
});

describe("final review: size axis on the new inputs", () => {
  it("NumberInput / PasswordInput / PinInput / TagsInput take size xs–xl", () => {
    expect(renderToStaticMarkup(<NumberInput aria-label="n" size="lg" />)).toContain('class="at-input at-input--lg at-number-input__control"');
    expect(renderToStaticMarkup(<PasswordInput aria-label="p" size="sm" />)).toContain('class="at-input at-input--sm at-password-input__control"');
    expect(renderToStaticMarkup(<PinInput aria-label="o" size="xl" />)).toMatch(/^<div class="at-pin-input at-pin-input--xl"[^>]*><input class="at-input at-input--xl at-pin-input__single"/);
    expect(renderToStaticMarkup(<TagsInput aria-label="t" size="xs" />)).toMatch(/^<div class="at-tags-input at-tags-input--xs"[^>]*><input class="at-input at-input--xs at-tags-input__source"/);
    expect(renderToStaticMarkup(<NumberInput aria-label="n" />)).toContain('class="at-input at-number-input__control"');
  });
});

describe("CheckboxGroup", () => {
  it("wraps checkboxes in a fieldset with a legend", () => {
    const html = renderToStaticMarkup(<CheckboxGroup legend="Màn hình"><Checkbox label="LED 01" name="screens" value="1" /></CheckboxGroup>);
    expect(html).toMatch(/^<fieldset class="at-checkbox__group"><legend class="at-checkbox__legend">Màn hình<\/legend><label class="at-checkbox">/);
  });
});

describe("Button: variant × color × size (Mantine style)", () => {
  it("a color without a variant renders filled, never a silent plain button", () => {
    expect(renderToStaticMarkup(<Button color="danger">Xoá</Button>)).toBe('<button type="button" class="at-btn at-btn--filled at-btn--danger">Xoá</button>');
    expect(renderToStaticMarkup(<IconButton label="Xoá" icon="trash" color="danger" />)).toMatch(/class="at-icon-btn at-icon-btn--filled at-icon-btn--danger"/);
  });

  it("Button variant × color classes", () => {
    expect(renderToStaticMarkup(<Button variant="light" color="danger">Xoá</Button>)).toBe('<button type="button" class="at-btn at-btn--light at-btn--danger">Xoá</button>');
    expect(renderToStaticMarkup(<Button>Huỷ</Button>)).toBe('<button type="button" class="at-btn">Huỷ</button>');
    expect(renderToStaticMarkup(<Button variant="filled">Lưu</Button>)).toBe('<button type="button" class="at-btn at-btn--filled">Lưu</button>');
    expect(renderToStaticMarkup(<Button variant="outline" color="gray" size="xl">X</Button>)).toBe('<button type="button" class="at-btn at-btn--outline at-btn--gray at-btn--xl">X</button>');
  });

  it("Button loading keeps the label and sets aria-busy", () => {
    const html = renderToStaticMarkup(<Button variant="filled" loading>Lưu</Button>);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain(">Lưu<");
  });

  it("Badge defaults to the light variant and takes color and size", () => {
    expect(renderToStaticMarkup(<Badge color="danger">Lỗi</Badge>)).toBe('<span class="at-badge at-badge--danger">Lỗi</span>');
    expect(renderToStaticMarkup(<Badge variant="filled" color="danger" size="lg">Lỗi</Badge>)).toBe('<span class="at-badge at-badge--filled at-badge--danger at-badge--lg">Lỗi</span>');
  });
});

describe("size on form controls", () => {
  it("MultiSelect/DatePicker/Checkbox accept size", () => {
    expect(renderToStaticMarkup(<Checkbox size="lg" label="A" />)).toMatch(/^<label class="at-checkbox at-checkbox--lg">/);
    expect(renderToStaticMarkup(<DatePicker id="d" size="sm" />)).toMatch(/class="at-input at-input--sm at-datepicker__input"/);
    expect(renderToStaticMarkup(<MultiSelect id="m" label="Khu vực" size="lg" options={[{ label: "Hà Nội" }]} />)).toMatch(/class="at-multiselect at-multiselect--lg"/);
  });
});

describe("navigation variants", () => {
  it("Grid layout main-aside wins over cols", () => {
    expect(renderToStaticMarkup(<Grid layout="main-aside" cols={3} />)).toBe('<div class="at-grid at-grid--main-aside"></div>');
    expect(renderToStaticMarkup(<Grid layout="aside-main" dense />)).toBe('<div class="at-grid at-grid--aside-main"></div>');
  });

  it("AppShell prints a skip link to main first; mainId and skipLink={false}", () => {
    const html = renderToStaticMarkup(<AppShell><AppShellMain /></AppShell>);
    expect(html).toMatch(/^<div class="at-shell"[^>]*><a class="at-skip-link" href="#content">Bỏ qua tới nội dung<\/a><div class="at-shell__main" id="content"><\/div>/);
    const custom = renderToStaticMarkup(<AppShell mainId="noi-dung" skipLink="Tới nội dung"><AppShellMain /></AppShell>);
    expect(custom).toContain('<a class="at-skip-link" href="#noi-dung">Tới nội dung</a>');
    expect(custom).toContain('<div class="at-shell__main" id="noi-dung">');
    expect(renderToStaticMarkup(<AppShell skipLink={false}><AppShellMain id="x" /></AppShell>)).not.toContain("at-skip-link");
    expect(renderToStaticMarkup(<AppShell><AppShellMain id="own" /></AppShell>)).toContain('<div class="at-shell__main" id="own">');
  });

  it("Progress color adds the status modifier", () => {
    expect(renderToStaticMarkup(<Progress value={40} color="danger" aria-label="Lỗi" />)).toMatch(/^<div class="at-progress at-progress--danger"/);
    expect(renderToStaticMarkup(<Progress value={40} aria-label="Xong" />)).toMatch(/^<div class="at-progress"/);
  });

  it("ListBodyLink renders a.at-list__body", () => {
    expect(renderToStaticMarkup(<ListBodyLink href="/x">A</ListBodyLink>)).toBe('<a class="at-list__body" href="/x">A</a>');
  });

  it("AppShellMain keeps `as` and takes the shell's main id", () => {
    const html = renderToStaticMarkup(<AppShell><AppShellMain as="main">x</AppShellMain></AppShell>);
    expect(html).toContain('<main class="at-shell__main" id="content">x</main>');
  });

  it("DropdownMenu with an icon-only trigger (69)", () => {
    const html = renderToStaticMarkup(<DropdownMenu label="Thao tác khác" icon="dots-vertical" align="end"><MenuItem href="#">Sửa</MenuItem></DropdownMenu>);
    expect(html).toContain('<summary class="at-menu__trigger at-icon-btn" aria-haspopup="menu" aria-label="Thao tác khác"><svg');
    expect(html).toContain("#at-icon-dots-vertical");
    expect(html).not.toContain("chevron-down");
    expect(html).toContain('<div class="at-menu__content" role="menu" aria-label="Thao tác khác">');
  });

  it("Metric (61)", () => {
    expect(renderToStaticMarkup(<Metric label="Tổng lượt phát" value="12.480" total="/ 20.000" delta="+8%" trend="up" display />)).toBe(
      '<div class="at-metric at-metric--display"><p class="at-metric__label">Tổng lượt phát</p><p class="at-metric__value">12.480 <span class="at-metric__total">/ 20.000</span></p><p class="at-metric__delta at-metric__delta--up">+8%</p></div>',
    );
    expect(renderToStaticMarkup(<Metric label="Lỗi" value="3" />)).toBe('<div class="at-metric"><p class="at-metric__label">Lỗi</p><p class="at-metric__value">3</p></div>');
  });

  it("Card danger", () => {
    expect(renderToStaticMarkup(<Card danger flush />)).toBe('<section class="at-card at-card--flush at-card--danger"></section>');
  });
  it("FormActions sticky", () => {
    expect(renderToStaticMarkup(<FormActions sticky />)).toBe('<div class="at-form-actions at-form-actions--sticky"></div>');
    expect(renderToStaticMarkup(<FormActions />)).toBe('<div class="at-form-actions"></div>');
    expect(renderToStaticMarkup(<FormActions sticky card />)).toBe('<div class="at-form-actions at-form-actions--sticky at-form-actions--card"></div>');
  });

  it("Tabs flush adds at-tabs--flush", () => {
    expect(renderToStaticMarkup(<Tabs variant="pills" flush />)).toMatch(/class="at-tabs at-tabs--pills at-tabs--flush"/);
  });

  it("Tabs variant pills and Pagination size", () => {
    expect(renderToStaticMarkup(<Tabs variant="pills" />)).toMatch(/class="at-tabs at-tabs--pills"/);
    expect(renderToStaticMarkup(<Pagination aria-label="p" page={1} count={3} size="lg" />)).toMatch(/class="at-pagination at-pagination--lg"/);
  });
});

describe("Alert axes", () => {
  it("Alert variant × color classes", () => {
    expect(renderToStaticMarkup(<Alert color="danger">Lỗi</Alert>)).toMatch(/^<div class="at-alert at-alert--danger" role="alert">/);
    expect(renderToStaticMarkup(<Alert variant="filled" color="success">Xong</Alert>)).toMatch(/^<div class="at-alert at-alert--filled at-alert--success" role="status">/);
  });
});

describe("data display axes", () => {
  it("Avatar sizes and Tag variant × color", () => {
    expect(renderToStaticMarkup(<Tag color="primary">Hà Nội</Tag>)).toMatch(/^<span class="at-tag at-tag--primary">/);
    expect(renderToStaticMarkup(<Tag variant="outline" color="danger">Lỗi</Tag>)).toMatch(/^<span class="at-tag at-tag--outline at-tag--danger">/);
  });
  it("Avatar omits role=img when aria-hidden is true", () => {
    const html = renderToStaticMarkup(<Avatar size="sm" aria-hidden="true">DK</Avatar>);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('role="img"');
    expect(renderToStaticMarkup(<Avatar size="sm" name="Duy Khánh">DK</Avatar>)).toContain('role="img"');
  });
});

describe("AppShell", () => {
  it("adds at-shell--fit only with fit", () => {
    expect(renderToStaticMarkup(<AppShell fit />)).toContain('class="at-shell at-shell--fit"');
    const plain = renderToStaticMarkup(<AppShell />);
    expect(plain).toContain('class="at-shell"');
    expect(plain).not.toContain("at-shell--fit");
  });

  it("supports collapsed, defaultCollapsed and persist props", () => {
    expect(renderToStaticMarkup(<AppShell defaultCollapsed />)).toContain('data-collapsed="true"');
    expect(renderToStaticMarkup(<AppShell collapsed={false} />)).toContain('data-collapsed="false"');
    expect(renderToStaticMarkup(<AppShell />)).not.toContain("data-collapsed=");
    expect(renderToStaticMarkup(<AppShell persist={false} />)).toContain('data-at-persist="false"');
    expect(renderToStaticMarkup(<AppShell persist="my-nav" />)).toContain('data-at-persist="my-nav"');
  });

  it("renders SidebarToggle with ARIA and js-only hidden attributes", () => {
    const html = renderToStaticMarkup(<SidebarToggle />);
    expect(html).toContain('class="at-sidebar__toggle"');
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-controls="at-nav"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="Thu gọn menu"');
    expect(html).toContain('data-at-label-collapse="Thu gọn menu"');
    expect(html).toContain('data-at-label-expand="Mở rộng menu"');
    expect(html).toContain('data-at-js-only=""');
    expect(html).toContain('hidden=""');
    expect(html).toContain("at-icon-layout-sidebar-left-collapse");
    expect(html).toContain('<span class="at-sidebar__label">Thu gọn</span>');
  });

  it("mounts SidebarToggle inside AppShell and enforces controlled collapsed prop", () => {
    const onCollapsed = vi.fn();
    const { el, root } = mount(
      <AppShell collapsed={false} onCollapsedChange={onCollapsed}>
        <AppShellSidebar>
          <Sidebar id="at-nav" aria-label="Menu">
            <SidebarFooter>
              <SidebarToggle />
            </SidebarFooter>
          </Sidebar>
        </AppShellSidebar>
        <AppShellTopbar>
          <Topbar><TopbarMenu label="Mở menu" /></Topbar>
        </AppShellTopbar>
        <AppShellMain id="content" />
      </AppShell>,
    );
    const shell = el.querySelector<HTMLElement>("[data-at-shell]")!;
    const toggle = el.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    expect(toggle.hidden).toBe(false);
    act(() => toggle.click());
    expect(onCollapsed).toHaveBeenCalledWith(true);
    expect(shell.getAttribute("data-collapsed")).toBe("false");
    act(() => root.unmount());
  });
});

describe("TopbarAccount", () => {
  it("renders avatar trigger, label header and auto separator before children", () => {
    const html = renderToStaticMarkup(
      <TopbarAccount initials="DK" name="Duy Khánh" email="khanh.bui@attvietnam.vn">
        <a className="at-menu__item" role="menuitem" href="/settings">Cài đặt tài khoản</a>
      </TopbarAccount>,
    );
    expect(html).toContain('class="at-menu at-menu--end"');
    expect(html).toContain('data-at-menu=""');
    expect(html).toContain('class="at-menu__trigger at-topbar__action"');
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-label="Tài khoản"');
    expect(html).toContain('<span class="at-avatar at-avatar--sm" aria-hidden="true">DK</span>');
    expect(html).toContain('<p class="at-menu__label">Duy Khánh<br/>khanh.bui@attvietnam.vn</p><hr class="at-menu__separator"/>');
  });

  it("falls back to user icon when no initials or src, and omits separator without header", () => {
    const noAvatar = renderToStaticMarkup(<TopbarAccount />);
    expect(noAvatar).toContain("at-icon-user");
    expect(noAvatar).not.toContain("at-menu__label");
    expect(noAvatar).not.toContain("at-menu__separator");

    const onlyItems = renderToStaticMarkup(
      <TopbarAccount>
        <a className="at-menu__item" role="menuitem" href="/settings">Cài đặt</a>
      </TopbarAccount>,
    );
    expect(onlyItems).not.toContain("at-menu__label");
    expect(onlyItems).not.toContain("at-menu__separator");
  });

  it("mounts TopbarAccount and enforces controlled open prop", () => {
    const onOpen = vi.fn();
    const { el, root } = mount(
      <TopbarAccount initials="DK" open={false} onOpenChange={onOpen}>
        <a className="at-menu__item" role="menuitem" href="/settings">Cài đặt</a>
      </TopbarAccount>,
    );
    const details = el.querySelector<HTMLDetailsElement>("details.at-menu")!;
    act(() => {
      details.open = true;
      details.dispatchEvent(new Event("toggle"));
    });
    expect(onOpen).toHaveBeenCalledWith(true);
    expect(details.open).toBe(false);
    act(() => root.unmount());
  });
});

describe("Card", () => {
  it("is flat by default and adds at-card--shadow only with shadow", () => {
    expect(renderToStaticMarkup(<Card shadow aria-label="c">x</Card>)).toContain('class="at-card at-card--shadow"');
    const flat = renderToStaticMarkup(<Card aria-label="c">x</Card>);
    expect(flat).toContain('class="at-card"');
    expect(flat).not.toContain("at-card--shadow");
  });
});

describe("BottomNav", () => {
  it("more than five items: warns and still renders (a CMS-driven menu must not crash the page)", async () => {
    const { BottomNav } = await import("../src");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const items = ["Một", "Hai", "Ba", "Bốn", "Năm", "Sáu"].map((label) => ({ href: "#", label }));
    const html = renderToStaticMarkup(<BottomNav aria-label="Điều hướng chính" items={items} />);
    expect(html.match(/at-bottom-nav__item/g)?.length).toBe(6);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("at most five"));
    error.mockRestore();
  });
  it("marks the current item and wraps string children in the label", async () => {
    const { BottomNav, BottomNavItem } = await import("../src");
    const html = renderToStaticMarkup(
      <BottomNav aria-label="Điều hướng chính"><BottomNavItem href="/" current>Tổng quan</BottomNavItem></BottomNav>,
    );
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('<span class="at-bottom-nav__label">Tổng quan</span>');
  });
});

describe("icon props accept a Tabler (or any) icon element", () => {
  it("SidebarItem, IconButton, MenuItem and BottomNavItem render an element icon as is", async () => {
    const { SidebarItem, IconButton, BottomNavItem } = await import("../src");
    const el = <svg className="at-icon" data-test="tabler-key" />;
    expect(renderToStaticMarkup(<SidebarItem href="/" icon={el}>Khoá</SidebarItem>)).toContain('data-test="tabler-key"');
    expect(renderToStaticMarkup(<IconButton icon={el} label="Khoá" />)).toContain('data-test="tabler-key"');
    expect(renderToStaticMarkup(<BottomNavItem href="/" icon={el}>Khoá</BottomNavItem>)).toContain('data-test="tabler-key"');
    // a sprite name still draws the sprite icon
    expect(renderToStaticMarkup(<SidebarItem href="/" icon="users">Người dùng</SidebarItem>)).toContain("#at-icon-users");
  });
});

describe("Chart legend by status (spec 2026-12-04-transcoder-feedback-1.8 §3)", () => {
  it("a legend item with status gets at-chart-status-<status>", async () => {
    const { Chart, statusClass } = await import("../src");
    const html = renderToStaticMarkup(
      <Chart title="Job" titleId="j" legend={[{ label: "Xong", status: "success" }, { label: "Lỗi", status: "danger" }, { label: "Kế hoạch", series: 2 }]}>
        <svg />
      </Chart>,
    );
    expect(html).toContain('class="at-chart__legend-item at-chart-status-success"');
    expect(html).toContain('class="at-chart__legend-item at-chart-status-danger"');
    expect(html).toContain('class="at-chart__legend-item at-chart-series-2"');
    expect(statusClass("warning")).toBe("at-chart-status-warning");
  });
});

describe("auth layout parts", () => {
  it("AuthTile subtle adds the modifier and keeps the prop off the DOM", () => {
    expect(renderToStaticMarkup(<AuthTile subtle>x</AuthTile>)).toBe('<div class="at-auth__tile at-auth__tile--subtle">x</div>');
    expect(renderToStaticMarkup(<AuthTile>x</AuthTile>)).toBe('<div class="at-auth__tile">x</div>');
  });
  it("Auth parts render their tags", () => {
    const html = renderToStaticMarkup(<><AuthHeadline /><AuthEyebrow /><AuthLegal /><AuthRow /><AuthNote /><AuthShowcase /><AuthDesc /></>);
    expect(html).toBe('<p class="at-auth__headline"></p><p class="at-auth__eyebrow"></p><p class="at-auth__legal"></p><div class="at-auth__row"></div><div class="at-auth__note"></div><div class="at-auth__showcase"></div><p class="at-auth__desc"></p>');
  });
});

describe("Input actions", () => {
  it("renders the wrap and the actions slot, mono font", () => {
    const html = renderToStaticMarkup(
      <Input id="k" aria-label="k" mono readOnly actions={<button className="at-input__action" type="button" aria-label="Chép" data-at-copy="k" />} />,
    );
    expect(html).toContain('<div class="at-input__wrap">');
    expect(html).toContain('class="at-input at-input--mono"');
    expect(html).toContain('<div class="at-input__actions"><button class="at-input__action"');
  });

  it("InputProps stays an interface that products can extend", () => {
    interface KeyFieldProps extends InputProps {
      hint?: string;
    }
    const KeyField = ({ hint, ...rest }: KeyFieldProps) => <Input {...rest} aria-describedby={hint} />;
    expect(renderToStaticMarkup(<KeyField id="k" aria-label="k" actions={<span />} />)).toContain('<div class="at-input__actions">');
  });
});

describe("InputAction", () => {
  it("copy renders a js-only icon button pointing at the input", () => {
    const html = renderToStaticMarkup(<InputAction copy="k" aria-label="Chép" />);
    expect(html).toMatch(/^<button class="at-input__action" type="button"/);
    expect(html).toContain('data-at-copy="k"');
    expect(html).toContain("hidden");
    expect(html).toContain("#at-icon-copy");
  });

  it("reveal shows and masks the input once mounted", () => {
    const { el, root } = mount(
      <Input id="rk" aria-label="Stream key" readOnly defaultValue="abc" type="password" actions={<InputAction reveal="rk" aria-label="Hiện stream key" />} />,
    );
    const btn = el.querySelector<HTMLButtonElement>("[data-at-reveal]")!;
    expect(btn.hidden).toBe(false);
    act(() => btn.click());
    expect(el.querySelector<HTMLInputElement>("#rk")!.type).toBe("text");
    act(() => root.unmount());
  });
});

describe("Card flat", () => {
  it("renders at-card--flat only when flat is true", () => {
    const def = renderToStaticMarkup(<Card aria-label="c">x</Card>);
    expect(def).toContain('class="at-card"');
    expect(def).not.toContain("at-card--flat");
    const flat = renderToStaticMarkup(<Card flat aria-label="c">x</Card>);
    expect(flat).toContain('class="at-card at-card--flat"');
  });
});

describe("Enterprise polish React parts (TableSub, Topbar*, CommandPalette hideTrigger)", () => {
  it("renders TableSub, TopbarCrumb/Sep/Current/Search and CommandPalette hideTrigger", () => {
    const t = renderToStaticMarkup(<TableSub>Sảnh 1</TableSub>);
    expect(t).toBe('<span class="at-table__sub">Sảnh 1</span>');
    const tb = renderToStaticMarkup(
      <Topbar>
        <TopbarCrumb>
          <span>Công ty</span>
          <TopbarSep aria-hidden="true">/</TopbarSep>
          <TopbarCurrent>Tổng quan</TopbarCurrent>
        </TopbarCrumb>
        <TopbarSearch href="list" target="at-cmd" label="Tìm nhanh" shortcut="⌘K" />
      </Topbar>,
    );
    expect(tb).toContain('class="at-topbar__crumb"');
    expect(tb).toContain('class="at-topbar__sep"');
    expect(tb).toContain('class="at-topbar__current"');
    expect(tb).toContain('class="at-topbar__search"');
    expect(tb).toContain('data-at-command-open="at-cmd"');
    expect(tb).toContain('class="at-topbar__search-label"');
    expect(tb).toContain('<kbd class="at-kbd">⌘K</kbd>');
    const cmd = renderToStaticMarkup(<CommandPalette id="at-cmd" searchHref="list" triggerLabel="Tìm nhanh" hideTrigger items={[]} />);
    expect(cmd).not.toContain("at-command__trigger");
    expect(cmd).toContain('id="at-cmd"');
  });

  it("renders SidebarLogoMark with at-sidebar__logo-mark class", () => {
    const html = renderToStaticMarkup(<SidebarLogoMark src="/adtrue-ui/brand/logo-mark.png" alt="AdTRUE" />);
    expect(html).toContain('<img class="at-sidebar__logo-mark" src="/adtrue-ui/brand/logo-mark.png" alt="AdTRUE"/>');
  });
});

describe("TimePicker seconds (C4)", () => {
  it("seconds sets data-seconds and the HH:mm:ss placeholder", async () => {
    const { TimePicker } = await import("../src");
    const html = renderToStaticMarkup(<TimePicker aria-label="Giờ" seconds defaultValue="08:00:30" />);
    expect(html).toContain("data-seconds=\"\"");
    expect(html).toContain('placeholder="HH:mm:ss"');
    expect(renderToStaticMarkup(<TimePicker aria-label="Giờ" />)).not.toContain("data-seconds");
  });
});

describe("Preset", () => {
  it("renders the group, its label and buttons with their values, hint and tick", () => {
    const html = renderToStaticMarkup(
      <Preset label="Chọn nhanh" labelId="pr-x">
        <PresetItem values={{ start: "2026-12-15", end: "2026-12-21" }} hint="15/12 – 21/12">7 ngày tới</PresetItem>
        <PresetItem values={{ volume: "0" }} disabled>Tắt tiếng</PresetItem>
      </Preset>,
    );
    expect(html).toContain('<div class="at-preset" role="group" aria-labelledby="pr-x" data-at-preset="" data-at-js-only="" hidden="">');
    expect(html).toContain('<span class="at-preset__label" id="pr-x">Chọn nhanh</span><div class="at-preset__list">');
    expect(html).toContain('data-at-preset-values="{&quot;start&quot;:&quot;2026-12-15&quot;,&quot;end&quot;:&quot;2026-12-21&quot;}"');
    expect(html).toContain('<span class="at-preset__body">7 ngày tới<span class="at-preset__hint">15/12 – 21/12</span></span>');
    expect(html).toContain('class="at-icon at-preset__check"');
    expect(html).toMatch(/<button class="at-preset__item" type="button" aria-pressed="false"[^>]*disabled=""/);
  });

  it("size, tiles and inline set the modifiers", () => {
    const html = renderToStaticMarkup(<Preset label="Ngày" size="sm" tiles inline><PresetItem values={{ days: ["6", "7"] }}>T7, CN</PresetItem></Preset>);
    expect(html).toContain('class="at-preset at-preset--sm at-preset--tiles at-preset--inline"');
    expect(html).toContain("&quot;days&quot;:[&quot;6&quot;,&quot;7&quot;]");
  });
});

describe("MediaThumb state (state-debt §9)", () => {
  it("status writes data-state, not the deprecated modifier", () => {
    const html = renderToStaticMarkup(<MediaThumb status="error" />);
    expect(html).toContain('data-state="error"');
    expect(html).not.toContain("at-media--error");
  });
});

describe("Link (spec 2026-12-17-missing-components §4.1)", () => {
  it("disabled drops href even when one is passed", () => {
    const html = renderToStaticMarkup(<Link href="/x" disabled>Xem</Link>);
    expect(html).not.toContain("href=");
    expect(html).toContain('aria-disabled="true"');
  });
  it("external adds target, rel, the icon and the screen-reader hint", () => {
    const html = renderToStaticMarkup(<Link href="/x" external>Hướng dẫn</Link>);
    for (const s of ['target="_blank"', 'rel="noopener noreferrer"', "(mở tab mới)", "at-icon-external-link"]) expect(html).toContain(s);
  });
  it("modifiers", () => {
    expect(renderToStaticMarkup(<Link href="/x" inline dimmed>Xem</Link>)).toContain('class="at-link at-link--inline at-link--dimmed"');
  });
});

describe("Text (spec 2026-12-17-missing-components §4.2)", () => {
  it("truncate and lines map to modifiers, data-at-text and --at-lines", () => {
    expect(renderToStaticMarkup(<Text truncate tone="dimmed">Vincom</Text>)).toBe('<span class="at-text at-text--truncate at-text--dimmed" data-at-text="">Vincom</span>');
    const html = renderToStaticMarkup(<Text lines={3}>Mô tả</Text>);
    expect(html).toContain("at-text--clamp");
    expect(html).toContain("--at-lines:3");
  });
  it("copyable renders a wrap and a copy button pointing at the text", () => {
    const html = renderToStaticMarkup(<Text mono copyable copyLabel="Chép stream key" id="k1">abc</Text>);
    expect(html).toContain('class="at-text__wrap"');
    expect(html).toContain('data-at-copy="k1"');
    expect(html).toContain('aria-label="Chép stream key"');
  });
});

describe("InlineLoading and Result (spec 2026-12-17-missing-components §4.3, §4.6)", () => {
  it("InlineLoading picks the indicator from status", () => {
    const l = renderToStaticMarkup(<InlineLoading status="loading">Đang lưu…</InlineLoading>);
    expect(l).toContain('role="status"');
    expect(l).toContain('data-state="loading"');
    expect(l).toContain("at-spinner");
    expect(renderToStaticMarkup(<InlineLoading status="success">Đã lưu</InlineLoading>)).toContain("at-icon-check");
    expect(renderToStaticMarkup(<InlineLoading status="error">Không lưu được</InlineLoading>)).toContain("at-icon-alert-circle");
  });
  it("Result code: an error page shows the code and no icon (spec 2026-12-18-own-components-review §3.1)", () => {
    const r = renderToStaticMarkup(<Result code={404} icon="alert-circle" title="Không tìm thấy trang" actions={<a className="at-btn" href="/">Về trang tổng quan</a>} />);
    expect(r).toContain('<p class="at-result__code">404</p>');
    expect(r).not.toContain("at-result__icon");
    expect(r).toMatch(/<h1 class="at-result__title"/);
  });
  it("Result: colour modifier, heading level, processing", () => {
    const r = renderToStaticMarkup(<Result color="success" icon="circle-check" title="Đã gửi duyệt" titleAs="h2" actions={<a className="at-btn" href="/">Về danh sách</a>} />);
    expect(r).toContain('class="at-result at-result--success"');
    expect(r).toContain('<h2 class="at-result__title">Đã gửi duyệt</h2>');
    const p = renderToStaticMarkup(<Result processing title="Đang xử lý video" />);
    expect(p).toContain('role="status"');
    expect(p).toContain("at-spinner");
  });
});

describe("InlineEdit (spec 2026-12-17-components-3b-design.md §4)", () => {
  it("renders the value, a pencil link named with field and value, and a hidden JS-only form", () => {
    const html = renderToStaticMarkup(<InlineEdit value="Khuyến mãi Tết" label="Tên playlist" editHref="/playlists/12/edit" formAction="/playlists/12/rename" name="name" />);
    expect(html).toContain('<span class="at-inline-edit__value"');
    expect(html).toContain('href="/playlists/12/edit"');
    expect(html).toContain('aria-label="Sửa Tên playlist: Khuyến mãi Tết"');
    expect(html).toMatch(/<form class="at-inline-edit__form"[^>]*hidden=""/);
    expect(html).toContain('aria-label="Tên playlist"');
    expect(html).not.toContain("data-at-saved-text");
  });
  it("disabled: the pencil is a disabled button; readOnly: no pencil", () => {
    expect(renderToStaticMarkup(<InlineEdit value="A" label="Tên" editHref="/e" disabled />)).toMatch(/<button[^>]*at-inline-edit__edit[^>]*disabled=""/);
    expect(renderToStaticMarkup(<InlineEdit value="A" label="Tên" editHref="/e" readOnly />)).not.toContain("at-inline-edit__edit");
    expect(renderToStaticMarkup(<InlineEdit value="A" label="Tên" editHref="/e" savedText="保存しました" />)).toContain('data-at-saved-text="保存しました"');
  });
});

describe("Transfer (spec 2026-12-17-components-3b-design.md §3)", () => {
  it("renders one named checkbox list in a fieldset; the picked items start ticked", () => {
    const html = renderToStaticMarkup(<Transfer name="screens[]" label="Màn hình" items={[{ value: "a", label: "A" }, { value: "b", label: "B", disabled: true }]} defaultValue={["a"]} />);
    expect(html).toMatch(/^<fieldset class="at-transfer" data-at-transfer="">/);
    expect(html).toContain('<legend class="at-transfer__legend">Màn hình</legend>');
    expect(html).toMatch(/name="screens\[\]" checked="" value="a"/);
    expect(html).toMatch(/<input[^>]*disabled=""[^>]*value="b"|<input[^>]*value="b"[^>]*disabled=""/);
  });
  it("error links aria-describedby; loading sets aria-busy", () => {
    const html = renderToStaticMarkup(<Transfer name="s" label="M" items={[]} error="Chọn một" errorId="e1" loading />);
    expect(html).toContain('aria-invalid="true" aria-describedby="e1" aria-busy="true"');
    expect(html).toContain('<p class="at-transfer__error" id="e1">Chọn một</p>');
  });
});

describe("TreeSelect (spec 2026-12-17-components-3b-design.md §1)", () => {
  const items = [{ value: "hn", label: "Hà Nội", children: [{ value: "a", label: "A" }, { value: "b", label: "B" }] }];
  it("renders a JS-only combobox trigger and the checkbox tree with leaf counts", () => {
    const html = renderToStaticMarkup(<TreeSelect id="t" name="s[]" label="Màn hình" items={items} defaultValue={["b"]} />);
    expect(html).toMatch(/<div class="at-tree-select__control" data-at-js-only="" hidden="">/);
    expect(html).toContain('role="combobox" aria-haspopup="tree" aria-expanded="false"');
    expect(html).toContain('<ul class="at-tree" data-at-tree="" data-at-tree-check="" aria-label="Màn hình">');
    expect(html).toContain('<span class="at-tree__count">2</span>');
    expect(html).toMatch(/name="s\[\]" checked="" value="b"/);
  });
  it("readOnly and invalid go on the trigger; loading on the content", () => {
    const html = renderToStaticMarkup(<TreeSelect id="t" name="s" label="M" items={items} readOnly invalid loading />);
    expect(html).toContain('aria-readonly="true" aria-invalid="true"');
    expect(html).toContain('<div class="at-tree-select__content" aria-busy="true">');
  });
  it("readOnly: the tree's boxes cannot change before JS runs, and the picks still submit (review 2026-12-21)", () => {
    const html = renderToStaticMarkup(<TreeSelect id="t" name="s[]" label="M" items={items} defaultValue={["b"]} readOnly />);
    const boxes = html.match(/<input class="at-tree__check"[^>]*>/g)!;
    expect(boxes).toHaveLength(3);
    for (const b of boxes) expect(b).toContain('disabled=""');
    expect(html.match(/<input type="hidden"[^>]*>/g)).toEqual(['<input type="hidden" name="s[]" value="b"/>']);
  });
  it("checkMode node: groups are choices of their own; read-only sends one value (94)", () => {
    const html = renderToStaticMarkup(<TreeSelect id="t" name="s[]" label="M" items={items} checkMode="node" defaultValue={["hn"]} />);
    expect(html).toContain('data-at-tree-check="node"');
    expect(html).toMatch(/<input class="at-tree__check" type="checkbox" aria-label="Hà Nội"[^>]*name="s\[\]"[^>]*checked=""[^>]*value="hn"/);
    const ro = renderToStaticMarkup(<TreeSelect id="t" name="s[]" label="M" items={items} checkMode="node" defaultValue={["hn", "a"]} readOnly />);
    expect(ro.match(/<input type="hidden"[^>]*>/g)).toEqual(['<input type="hidden" name="s[]" value="hn"/>']);
  });
  it("single: radios with one name; read-only sends the picked node (95)", () => {
    const html = renderToStaticMarkup(<TreeSelect single id="t" name="f" label="M" items={items} defaultValue="hn" />);
    expect(html).toContain('data-at-tree-select="single"');
    expect(html).toContain('data-at-tree-check="single"');
    expect(html.match(/type="radio"/g)).toHaveLength(3);
    expect(html.match(/checked=""/g)).toHaveLength(1);
    const ro = renderToStaticMarkup(<TreeSelect single id="t" name="f" label="M" items={items} defaultValue="hn" readOnly />);
    expect(ro.match(/<input type="hidden"[^>]*>/g)).toEqual(['<input type="hidden" name="f" value="hn"/>']);
  });
});

describe("Cascader (spec 2026-12-17-components-3b-design.md §2)", () => {
  const items = [{ value: "retail", label: "Bán lẻ", children: [{ value: "supermarket", label: "Siêu thị" }] }, { value: "other", label: "Khác" }];
  it("renders one named select per level, deeper options grouped by parent with data-parent", () => {
    const html = renderToStaticMarkup(<Cascader name="industry" label="Ngành hàng" levels={["Ngành", "Nhóm"]} items={items} defaultValue={["retail"]} />);
    expect(html).toMatch(/^<fieldset class="at-cascader" data-at-cascader="">/);
    expect(html).toContain('<select class="at-select__control" name="industry[0]" aria-label="Ngành">');
    expect(html).toContain('<option value="">Chọn ngành</option>');
    expect(html).toContain('<optgroup label="Bán lẻ"><option value="supermarket" data-parent="retail">Siêu thị</option></optgroup>');
    expect(html).toContain('<option value="retail" selected="">Bán lẻ</option>');
    expect(html).toMatch(/<button class="at-btn at-btn--sm at-cascader__next"[^>]*type="submit"[^>]*>Nạp tầng tiếp<\/button>/);
  });
  it("readOnly marks each select; error sets aria-invalid on the fieldset", () => {
    const html = renderToStaticMarkup(<Cascader name="i" label="N" levels={["Ngành"]} items={items} readOnly error="Sai" errorId="e" />);
    expect(html).toContain('aria-invalid="true" aria-describedby="e"');
    expect(html).toContain('aria-label="Ngành" aria-readonly="true"');
  });
});

describe("Splitter (spec 2026-12-17-components-3c-design.md §1)", () => {
  it("renders two panes with a JS-only separator between them, controlling the first pane", () => {
    const html = renderToStaticMarkup(
      <Splitter defaultSize={40} handleLabel="Đổi độ rộng danh sách">
        <SplitterPane id="p1" label="Danh sách">A</SplitterPane>
        <SplitterPane label="Nội dung">B</SplitterPane>
      </Splitter>,
    );
    expect(html).toContain('class="at-splitter" data-at-splitter="" style="--at-splitter-start:40%"');
    expect(html).toContain('<section class="at-splitter__pane" aria-label="Danh sách" id="p1">A</section>');
    expect(html).toMatch(/<div class="at-splitter__handle" role="separator" aria-orientation="vertical" aria-controls="p1" aria-label="Đổi độ rộng danh sách" tabindex="0" data-at-js-only="" hidden=""><\/div>/);
  });
  it("vertical, disabled and persist", () => {
    const html = renderToStaticMarkup(
      <Splitter vertical disabled persist="k" height="480px" handleLabel="H">
        <SplitterPane id="p1" label="A">A</SplitterPane>
        <SplitterPane label="B">B</SplitterPane>
      </Splitter>,
    );
    expect(html).toContain('class="at-splitter at-splitter--vertical" data-at-splitter="" data-at-persist="k"');
    expect(html).toContain("--at-splitter-height:480px");
    expect(html).toContain('aria-orientation="horizontal"');
    expect(html).toContain('aria-disabled="true"');
  });
});

describe("AppShellPanel (spec 2026-12-17-components-3c-design.md §2)", () => {
  it("renders an aside named by its title, a close link and the body; the toggle links to it", () => {
    const html = renderToStaticMarkup(
      <AppShell skipLink={false} defaultPanelOpen>
        <TopbarPanelToggle panel="p" label="Trợ lý" icon="robot" />
        <AppShellPanel id="p" title="Trợ lý AdTRUE" closeLabel="Đóng trợ lý" wide persist="assistant">Chat</AppShellPanel>
      </AppShell>,
    );
    expect(html).toContain('data-panel="open"');
    expect(html).toContain('<a class="at-topbar__action" href="#p" aria-controls="p" aria-label="Trợ lý" data-at-panel-toggle="">');
    expect(html).toContain('<aside id="p" class="at-shell__panel at-shell__panel--wide" aria-labelledby="p-title" data-at-persist="assistant">');
    expect(html).toContain('<h2 class="at-shell__panel-title" id="p-title">Trợ lý AdTRUE</h2>');
    expect(html).toContain('<a class="at-icon-btn at-icon-btn--sm" href="#" aria-label="Đóng trợ lý" data-at-panel-close="">');
    expect(html).toContain('<div class="at-shell__panel-body">Chat</div>');
  });
});

describe("TableSummary (spec 2026-12-17-components-3c-design.md §3.2)", () => {
  it("renders the total row footer", () => {
    expect(renderToStaticMarkup(<table><TableSummary><tr><th scope="row">Tổng</th></tr></TableSummary></table>)).toBe(
      '<table><tfoot class="at-table__summary"><tr><th scope="row">Tổng</th></tr></tfoot></table>',
    );
  });
});

describe("Table expandable rows (spec 2026-12-17-components-3c-design.md §3.1)", () => {
  it("the expand cell holds a JS-only chevron button that controls the detail row", () => {
    const html = renderToStaticMarkup(<table><tbody><tr id="r1"><TableExpandCell controls="r1-detail" label="Lịch phát của A" defaultExpanded /></tr></tbody></table>);
    expect(html).toContain('<td data-label="Chi tiết"><button class="at-table__expand" type="button" aria-expanded="true" aria-controls="r1-detail" aria-label="Lịch phát của A" data-at-js-only="" hidden="">');
    expect(html).toContain("#at-icon-chevron-right");
  });
  it("the detail row follows its row and spans the columns", () => {
    expect(renderToStaticMarkup(<table><tbody><TableDetailRow id="r1-detail" for="r1" colSpan={5}>D</TableDetailRow></tbody></table>)).toBe(
      '<table><tbody><tr class="at-table__detail" id="r1-detail" data-detail-for="r1"><td colSpan="5">D</td></tr></tbody></table>',
    );
  });
});

describe("Table column settings (spec 2026-12-17-components-3c-design.md §3.3–3.4)", () => {
  it("DataTable persist, Table resizable, a required toggle and the reset button", () => {
    const html = renderToStaticMarkup(
      <DataTable persist="campaigns">
        <TableColumnToggle column="name" label="Chiến dịch" required />
        <TableColumnsReset label="Đặt lại cột" />
        <Table resizable />
      </DataTable>,
    );
    expect(html).toContain('data-at-table="" data-at-persist="campaigns"');
    expect(html).toMatch(/<input class="at-checkbox__input" type="checkbox" (?=[^>]*checked="")(?=[^>]*disabled="")[^>]*data-at-col-toggle="name"/);
    expect(html).toContain('<button class="at-btn at-btn--subtle at-btn--sm" type="button" data-at-col-reset="">');
    expect(html).toContain('class="at-table at-table--resizable"');
  });
});

describe("EventCalendar (spec 2026-12-18-components-3d-design.md §1)", () => {
  const cell = (doc: Document, date: string) => doc.querySelector(`time[datetime="${date}"]`)?.closest("td");
  const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
  it("a multi-day event across the month edge is in every day it covers, outside days too (review focus 2)", () => {
    const doc = parse(renderToStaticMarkup(<EventCalendar month="2027-01" events={[{ id: "tet", title: "Khuyến mãi Tết", start: "2026-12-28", end: "2027-01-03", href: "#tet" }]} />));
    for (const d of ["2026-12-28", "2026-12-31", "2027-01-01", "2027-01-03"]) expect(cell(doc, d)?.textContent, d).toContain("Khuyến mãi Tết");
    expect(cell(doc, "2026-12-28")?.hasAttribute("data-outside")).toBe(true);
    expect(cell(doc, "2027-01-04")?.textContent).not.toContain("Khuyến mãi Tết");
  });
  it("more than maxPerDay: 3 shown and +N sự kiện listing all; today gets aria-current", () => {
    const events = [1, 2, 3, 4, 5].map((n) => ({ id: `e${n}`, title: `Chiến dịch ${n}`, start: "2027-01-15", href: `#e${n}` }));
    const doc = parse(renderToStaticMarkup(<EventCalendar month="2027-01" today="2027-01-15" events={events} />));
    const td = cell(doc, "2027-01-15")!;
    expect(td.getAttribute("aria-current")).toBe("date");
    expect([...td.children].find((c) => c.matches("ul.at-event-calendar__events"))!.querySelectorAll(".at-event-calendar__event")).toHaveLength(3);
    expect(td.querySelector(".at-event-calendar__more summary")?.textContent).toContain("+2 sự kiện");
    expect(td.querySelectorAll(".at-event-calendar__more .at-event-calendar__event")).toHaveLength(5);
  });
  it("links to ?month= without onMonthChange, buttons with it", () => {
    const links = parse(renderToStaticMarkup(<EventCalendar month="2027-01" today="2027-01-15" events={[]} />));
    expect(links.querySelector('a[aria-label="Tháng trước"]')?.getAttribute("href")).toBe("?month=2026-12");
    expect(links.querySelector('a[aria-label="Tháng sau"]')?.getAttribute("href")).toBe("?month=2027-02");
    const months: string[] = [];
    const { el } = mount(<EventCalendar month="2027-01" events={[]} onMonthChange={(m) => months.push(m)} />);
    act(() => el.querySelector<HTMLButtonElement>('button[aria-label="Tháng sau"]')!.click());
    expect(months).toEqual(["2027-02"]);
  });
});
