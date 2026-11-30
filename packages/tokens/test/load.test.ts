import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadTokens } from "../src/load";

function fixture(files: Record<string, unknown>): string {
  const dir = mkdtempSync(join(tmpdir(), "at-tokens-"));
  for (const [name, body] of Object.entries(files)) {
    writeFileSync(join(dir, name), JSON.stringify(body));
  }
  return dir;
}

const violet = {
  primitive: {
    color: {
      violet: {
        "400": { $type: "color", $value: "#a48bff" },
        "600": { $type: "color", $value: "#5b3cc4" },
      },
    },
  },
};

const sem = (token: object) => ({ semantic: { color: { primary: token } } });

describe("loadTokens", () => {
  it("resolves alias to primitive value", () => {
    const dir = fixture({
      "a.tokens.json": violet,
      "b.tokens.json": sem({
        $type: "color",
        $value: "{color.violet.600}",
        $extensions: { at: { dark: "{color.violet.400}", usage: "buttons" } },
      }),
    });
    const t = loadTokens(dir).find((x) => x.name === "color-primary")!;
    expect(t.light).toBe("#5b3cc4");
    expect(t.tier).toBe("semantic");
    expect(t.path).toEqual(["color", "primary"]);
  });

  it("dark alias resolves too", () => {
    const dir = fixture({
      "a.tokens.json": violet,
      "b.tokens.json": sem({
        $type: "color",
        $value: "{color.violet.600}",
        $extensions: { at: { dark: "{color.violet.400}", usage: "buttons" } },
      }),
    });
    expect(loadTokens(dir).find((x) => x.name === "color-primary")!.dark).toBe("#a48bff");
  });

  it("semantic token without dark falls back to light only for non-color types", () => {
    const missingDark = fixture({
      "b.tokens.json": { semantic: { color: { text: { $type: "color", $value: "#111111", $extensions: { at: { usage: "body" } } } } } },
    });
    expect(() => loadTokens(missingDark)).toThrow("semantic.color.text: missing dark value");

    const dim = fixture({
      "b.tokens.json": { semantic: { radius: { sm: { $type: "dimension", $value: "6px" } } } },
    });
    const r = loadTokens(dim).find((x) => x.name === "radius-sm")!;
    expect(r.dark).toBe("6px");
  });

  it("throws on unknown alias with path", () => {
    const dir = fixture({
      "b.tokens.json": { semantic: { color: { bg: { $type: "color", $value: "{color.nope.1}", $extensions: { at: { dark: "#000000", usage: "x" } } } } } },
    });
    expect(() => loadTokens(dir)).toThrow(/semantic\.color\.bg.*\{color\.nope\.1\}/);
  });

  it("throws on circular alias", () => {
    const dir = fixture({
      "a.tokens.json": {
        primitive: {
          color: {
            a: { $type: "color", $value: "{color.b}" },
            b: { $type: "color", $value: "{color.a}" },
          },
        },
      },
    });
    expect(() => loadTokens(dir)).toThrow(/circular/);
  });

  it("semantic color requires usage", () => {
    const dir = fixture({
      "b.tokens.json": { semantic: { color: { bg: { $type: "color", $value: "#ffffff", $extensions: { at: { dark: "#000000" } } } } } },
    });
    expect(() => loadTokens(dir)).toThrow("missing usage");
  });
});
