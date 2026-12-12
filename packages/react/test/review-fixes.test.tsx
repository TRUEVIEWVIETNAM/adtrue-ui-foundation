// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Button, Combobox, CommandPalette, SidebarItem } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("review fixes", () => {
  it("Combobox mode=\"select\" with no options yet renders the select form (options load later)", () => {
    const html = renderToStaticMarkup(<Combobox mode="select" options={[]} id="loc" name="location" required />);
    expect(html).toContain('<select class="at-input at-combobox__native"');
    expect(html).toContain('name="location"');
    expect(html).not.toContain("<datalist");
    // And the reverse: plain strings never switch it to select.
    expect(renderToStaticMarkup(<Combobox mode="text" options={[]} aria-label="Tìm" />)).toContain("<datalist");
  });

  it("CommandPalette item JSON cannot close the script tag", () => {
    const html = renderToStaticMarkup(
      <CommandPalette id="cp" items={[{ label: "</script><img src=x onerror=alert(1)>", href: "/x" }]} />,
    );
    expect(html).not.toContain("</script><img");
    const json = /<script[^>]*>([^]*?)<\/script>/.exec(html)![1];
    expect(JSON.parse(json)[0].label).toBe("</script><img src=x onerror=alert(1)>");
  });

  it("SidebarItem asChild keeps icon, label wrapper and count", () => {
    const html = renderToStaticMarkup(
      <SidebarItem asChild icon="home" count={3}>
        <a href="/">Trang chủ</a>
      </SidebarItem>,
    );
    expect(html).toMatch(/^<a [^>]*class="at-sidebar__item"/);
    expect(html).toContain("at-icon-home");
    expect(html).toContain('<span class="at-sidebar__label">Trang chủ</span>');
    expect(html).toContain('<span class="at-sidebar__count">3</span>');
  });

  it("Button asChild keeps the icon and label wrapper", () => {
    const html = renderToStaticMarkup(
      <Button asChild icon={<svg className="at-icon" />}>
        <a href="/new">Tạo</a>
      </Button>,
    );
    expect(html).toMatch(/^<a [^>]*class="at-btn"[^>]*><svg class="at-icon"><\/svg><span class="at-btn__label">Tạo<\/span><\/a>$/);
  });

  it("Button loading ignores activation (keyboard or click)", () => {
    const onClick = vi.fn();
    const el = document.createElement("div");
    document.body.append(el);
    act(() => createRoot(el).render(<Button loading onClick={onClick}>Lưu</Button>));
    act(() => el.querySelector("button")!.click());
    expect(onClick).not.toHaveBeenCalled();
  });
});
