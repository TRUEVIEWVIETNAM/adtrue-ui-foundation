// @ts-check
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const site = process.env.DOCS_SITE ?? "http://localhost:4321";
const base = process.env.DOCS_BASE ?? "/";
const withBase = (p) => `${base.replace(/\/$/, "")}/${p}`;

export default defineConfig({
  site,
  base,
  outDir: process.env.DOCS_OUT ?? "./dist",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: { vi: "AdTRUE UI", en: "AdTRUE UI" },
      logo: { src: "./src/assets/logo.png", replacesTitle: false, alt: "AdTRUE" },
      defaultLocale: "root",
      locales: {
        root: { label: "Tiếng Việt", lang: "vi" },
        en: { label: "English", lang: "en" },
      },
      head: [
        { tag: "link", attrs: { rel: "stylesheet", href: withBase("adtrue-ui/adtrue.css") } },
        { tag: "script", attrs: { src: withBase("adtrue-ui/adtrue.js"), defer: true } },
      ],
      customCss: ["./src/styles/theme.css"],
      // Wrapped code never scrolls, so code blocks need no keyboard focus (axe: scrollable-region-focusable).
      expressiveCode: { defaultProps: { wrap: true } },
      components: { Footer: "./src/components/Footer.astro" },
      sidebar: [
        { label: "Bắt đầu", translations: { en: "Getting started" }, link: "/getting-started/" },
        {
          label: "Nền tảng",
          translations: { en: "Foundations" },
          items: [
            { label: "Màu", translations: { en: "Color" }, link: "/foundations/colors/" },
            { label: "Chữ", translations: { en: "Typography" }, link: "/foundations/typography/" },
            { label: "Khoảng cách", translations: { en: "Spacing" }, link: "/foundations/spacing/" },
            { label: "Bo góc", translations: { en: "Radius" }, link: "/foundations/radius/" },
            { label: "Độ nổi", translations: { en: "Elevation" }, link: "/foundations/elevation/" },
            { label: "Chuyển động", translations: { en: "Motion" }, link: "/foundations/motion/" },
            { label: "Icon", translations: { en: "Icons" }, link: "/foundations/icons/" },
          ],
        },
        { label: "Component", translations: { en: "Components" }, items: [{ autogenerate: { directory: "components" } }] },
        { label: "Cho AI", translations: { en: "For AI" }, link: "/ai/" },
      ],
    }),
  ],
});
