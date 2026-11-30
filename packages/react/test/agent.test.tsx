import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Composer } from "../src";

describe("agent kit", () => {
  it("Composer commands JSON cannot close the script tag", () => {
    const html = renderToStaticMarkup(<Composer id="c" label="x" commands={[{ label: "/x", value: "</script><img src=x onerror=alert(1)>" }]} />);
    expect(html).not.toContain("</script><img");
    const json = /<script[^>]*>([^]*?)<\/script>/.exec(html)![1];
    expect(JSON.parse(json)[0].value).toBe("</script><img src=x onerror=alert(1)>");
  });
});
