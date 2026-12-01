/**
 * Renders app/layout.tsx + app/playlists/new/page.tsx of an output folder to HTML, the way Next.js would on the server.
 * Args: <work dir> <new|error>. Run with node --import tsx from the work folder (its tsconfig.json is tsconfig.render.json).
 */
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ReactElement, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const [work, state] = process.argv.slice(2);
const load = async (f: string) => import(pathToFileURL(join(work, f)).href);
const isAsync = (fn: unknown) => typeof fn === "function" && fn.constructor.name === "AsyncFunction";
/** Server components may be async: call them; client components (hooks) are rendered as elements. */
async function el(C: (p: never) => unknown, props: Record<string, unknown>): Promise<ReactNode> {
  return isAsync(C) ? ((await (C as (p: unknown) => Promise<ReactNode>)(props)) as ReactNode) : createElement(C as never, props as never);
}

const pageMod = await load("app/playlists/new/page.tsx");
const layoutMod = await load("app/layout.tsx");
const searchParams = Promise.resolve(state === "error" ? { error: "name" } : {});
const page = await el(pageMod.default, { searchParams, params: Promise.resolve({}) });
const html = renderToStaticMarkup((await el(layoutMod.default, { children: page })) as ReactElement);
const title = String(pageMod.metadata?.title ?? "Tạo playlist");
// Next.js adds <title> from `metadata`.
process.stdout.write("<!doctype html>" + html.replace("<head>", `<head><meta charset="utf-8"><title>${title}</title>`));
