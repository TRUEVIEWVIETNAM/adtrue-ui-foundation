// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { Button, Checkbox, CheckboxGroup, CommandPalette, Confirm, DataTable, DatePicker, DateRangePicker, Pagination, paginationItems, FormField, FormFieldControl, FormFieldError, FormFieldHint, Input, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, TableSelectAll, TableSelectRow } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode) {
  const el = document.createElement("div");
  document.body.append(el);
  const root = createRoot(el);
  act(() => root.render(node));
  return { el, root };
}

describe("component behaviour", () => {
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
    expect(html).toContain('<a class="at-btn at-btn--secondary" href="#">Huỷ</a>');
    expect(html).not.toContain("data-at-dialog-close");
  });
  it("without cancelHref, Cancel still closes the dialog", () => {
    const html = renderToStaticMarkup(<Confirm id="c" title="T" description="D" confirmLabel="Xoá" />);
    expect(html).toContain("data-at-dialog-close");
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

  it("DateRangePicker server markup submits ISO from two native date inputs", () => {
    const html = renderToStaticMarkup(<DateRangePicker id="r" legend="Khoảng ngày" defaultValue={{ from: "2026-12-01", to: "2026-12-31" }} />);
    expect(html).toMatch(/id="r-from" type="date" name="from" value="2026-12-01"/);
    expect(html).toMatch(/id="r-to" type="date" name="to" value="2026-12-31"/);
    expect(html).not.toMatch(/type="hidden" data-at-iso="r-from" name=/);
  });
});

describe("CheckboxGroup", () => {
  it("wraps checkboxes in a fieldset with a legend", () => {
    const html = renderToStaticMarkup(<CheckboxGroup legend="Màn hình"><Checkbox label="LED 01" name="screens" value="1" /></CheckboxGroup>);
    expect(html).toMatch(/^<fieldset class="at-checkbox__group"><legend class="at-checkbox__legend">Màn hình<\/legend><label class="at-checkbox">/);
  });
});
