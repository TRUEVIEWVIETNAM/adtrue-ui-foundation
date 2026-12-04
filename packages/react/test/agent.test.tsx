// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ChatLog, Composer, FileCard, ToolCall } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mount = (node: React.ReactNode) => {
  const el = document.createElement("div");
  document.body.append(el);
  const root = createRoot(el);
  act(() => root.render(node));
  return { el, unmount: () => act(() => root.unmount()) };
};

describe("agent kit", () => {
  it("Composer commands JSON cannot close the script tag", () => {
    const html = renderToStaticMarkup(<Composer id="c" label="x" commands={[{ label: "/x", value: "</script><img src=x onerror=alert(1)>" }]} />);
    expect(html).not.toContain("</script><img");
    const json = /<script[^>]*>([^]*?)<\/script>/.exec(html)![1];
    expect(JSON.parse(json)[0].value).toBe("</script><img src=x onerror=alert(1)>");
  });

  it("Composer renders the attach button only with onAttach, and clicking it calls onAttach", () => {
    expect(renderToStaticMarkup(<Composer id="c" label="x" />)).not.toContain("at-composer__attach");
    const onAttach = vi.fn();
    const m = mount(<Composer id="c3" label="x" onAttach={onAttach} />);
    const btn = m.el.querySelector<HTMLButtonElement>(".at-composer__attach")!;
    expect(btn.getAttribute("aria-label")).toBe("Đính kèm file");
    act(() => btn.click());
    expect(onAttach).toHaveBeenCalledTimes(1);
    m.unmount();
  });

  it("ChatLog streaming makes the log aria-busy", () => {
    expect(renderToStaticMarkup(<ChatLog streaming />)).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(<ChatLog />)).not.toContain("aria-busy");
  });

  it("ToolCall shows a title, a status icon and the status text", () => {
    const { el, unmount } = mount(<ToolCall status="error" name="send_command" title="Gửi lệnh" />);
    expect(el.querySelector(".at-tool-call__title")?.textContent).toBe("Gửi lệnh");
    expect(el.querySelector('.at-tool-call__icon use[href$="#at-icon-alert-circle"]')).not.toBeNull();
    expect(el.querySelector(".at-tool-call__status")?.textContent).toBe("Lỗi");
    expect(el.querySelector(".at-tool-call__chevron")).not.toBeNull();
    expect(el.querySelector("details")?.getAttribute("title")).toBeNull();
    unmount();
  });
  it("ToolCall without a title renders no title element; running draws its ring in CSS", () => {
    const { el, unmount } = mount(<ToolCall status="running" name="export_report" />);
    expect(el.querySelector(".at-tool-call__title")).toBeNull();
    expect(el.querySelector(".at-tool-call__icon")?.childElementCount).toBe(0);
    unmount();
  });
  it("FileCard compact renders an icon-only download link with a name", () => {
    const { el, unmount } = mount(<FileCard compact id="f" name="a.xlsx" format="Excel" size="9 KB" href="#" />);
    const a = el.querySelector("a.at-file-card__action")!;
    expect(a.classList.contains("at-icon-btn")).toBe(true);
    expect(a.getAttribute("aria-label")).toBe("Tải về");
    expect(a.getAttribute("aria-describedby")).toBe("f");
    expect(a.querySelector(".at-btn__label")).toBeNull();
    expect(el.querySelector(".at-file-card__icon.at-theme-icon.at-theme-icon--light")).not.toBeNull();
    unmount();
  });
});
