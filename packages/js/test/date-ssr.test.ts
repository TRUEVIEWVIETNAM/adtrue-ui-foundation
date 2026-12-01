// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { splitDateInput } from "../src/behaviors/datepicker";

/** Server-rendered (React) markup: a native date input that submits on its own, plus the hidden ISO twin without a name. */
function ssr() {
  document.body.innerHTML = '<div><input id="d" type="date" name="start" value="2026-11-30"><input type="hidden" data-at-iso="d" value="2026-11-30"></div>';
  return { input: document.getElementById("d") as HTMLInputElement, hidden: document.querySelector("input[data-at-iso]") as HTMLInputElement };
}

describe("date inputs rendered by a framework without JavaScript", () => {
  it("upgrade moves the name to the existing hidden input and shows dd/mm/yyyy", () => {
    const { input, hidden } = ssr();
    const s = splitDateInput(input, "vi");
    expect(s.hidden).toBe(hidden);
    expect(document.querySelectorAll("input[data-at-iso]").length).toBe(1);
    expect(input.type).toBe("text");
    expect(input.hasAttribute("name")).toBe(false);
    expect(input.value).toBe("30/11/2026");
    expect(hidden.name).toBe("start");
    expect(hidden.value).toBe("2026-11-30");
  });

  it("restore gives the name back to the native input and keeps the framework's hidden input", () => {
    const { input, hidden } = ssr();
    splitDateInput(input, "vi").restore();
    expect(input.type).toBe("date");
    expect(input.getAttribute("name")).toBe("start");
    expect(input.value).toBe("2026-11-30");
    expect(hidden.isConnected).toBe(true);
    expect(hidden.hasAttribute("name")).toBe(false);
  });
});
