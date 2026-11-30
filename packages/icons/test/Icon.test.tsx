import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Icon } from "../src/Icon";

describe("<Icon>", () => {
  it("decorative icon is hidden", () => {
    const html = renderToStaticMarkup(<Icon name="search" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("role=");
    expect(html).toContain('class="at-icon"');
    expect(html).toContain('href="/adtrue-ui/icons/sprite.svg#at-icon-search"');
    expect(html).toContain('width="20"');
  });

  it("labelled icon", () => {
    const html = renderToStaticMarkup(<Icon name="search" label="Tìm" size={24} className="x" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Tìm"');
    expect(html).not.toContain("aria-hidden");
    expect(html).toContain('class="at-icon x"');
    expect(html).toContain('width="24"');
  });

  it("custom sprite url", () => {
    const html = renderToStaticMarkup(<Icon name="add" sprite="/static/sprite.svg" />);
    expect(html).toContain('href="/static/sprite.svg#at-icon-add"');
  });
});
