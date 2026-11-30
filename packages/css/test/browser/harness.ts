export const HARNESS_ORIGIN = "http://localhost:4400";

export interface HarnessOptions {
  js: boolean;
  theme: "light" | "dark";
  longText?: boolean;
  host?: "tabler";
}

/** URL of dist/examples/harness.html showing one example. */
export function harnessUrl(component: string, file: string, opts: HarnessOptions): string {
  const q = new URLSearchParams({
    c: component,
    f: file,
    js: opts.js ? "1" : "0",
    theme: opts.theme,
    ...(opts.longText ? { long: "1" } : {}),
    ...(opts.host ? { host: opts.host } : {}),
  });
  return `${HARNESS_ORIGIN}/harness.html?${q}`;
}

export const LONG_TEXT = "Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)";
