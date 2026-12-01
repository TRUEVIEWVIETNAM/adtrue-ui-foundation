// Download and changelog pages (vi + en) from the release version, the asset names and CHANGELOG.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REPO, releaseUrl, tarballName, zipName, PACKAGES } from "../../../tools/release/assets";
import { releaseVersion } from "../../../tools/version";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(app, "..", "..");
const docs = join(app, "src", "content", "docs");
const v = releaseVersion(repo);
const url = (f: string) => releaseUrl(v, f);
const releases = `https://github.com/${REPO}/releases`;

const T = {
  vi: {
    title: "Tải về",
    desc: `Phiên bản hiện tại: ${v}. Mỗi bản phát hành nằm trên GitHub Releases.`,
    zipTitle: "Dự án render phía server (Drupal, Go, CodeIgniter, HTML tĩnh)",
    zip: `Tải [${zipName(v)}](${url(zipName(v))}), giải nén vào thư mục \`vendor/\` (hoặc \`public/\`) của dự án và nạp \`adtrue.css\` (\`adtrue.js\` nếu cần hành vi). Thư mục \`adtrue-ui-${v}/\` có \`VERSION\` và \`manifest.json\` (mã băm từng file) để biết đang dùng bản nào. Bộ kiểm tra chạy bằng \`node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check <đường dẫn>\`.`,
    npmTitle: "Dự án Next.js / React",
    npm: "Cài thẳng từ URL tarball của bản phát hành (thư viện không đưa lên npm); `@adtrue/lint` (dev) có lệnh `adtrue-ui` (check, init) và cấu hình Stylelint / ESLint:",
    allTitle: "Mọi file của bản này",
    aiTitle: "Cho AI của dự án",
    ai: "Sau khi cài, chạy một lần ở gốc repo để AI của dự án làm theo AdTRUE UI (xem trang Cho AI):",
    older: `Các bản trước: [GitHub Releases](${releases}).`,
    license: "Repo và bản phát hành xem, tải được công khai, nhưng **không cấp quyền dùng lại**: bản quyền thuộc ATT Việt Nam.",
  },
  en: {
    title: "Download",
    desc: `Current version: ${v}. Every release is on GitHub Releases.`,
    zipTitle: "Server-rendered projects (Drupal, Go, CodeIgniter, static HTML)",
    zip: `Download [${zipName(v)}](${url(zipName(v))}), unzip it into the project's \`vendor/\` (or \`public/\`) folder and load \`adtrue.css\` (and \`adtrue.js\` for behaviors). The \`adtrue-ui-${v}/\` folder has \`VERSION\` and \`manifest.json\` (a hash per file) so you know which version you run. Run the checker with \`node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check <path>\`.`,
    npmTitle: "Next.js / React projects",
    npm: "Install straight from the release tarball URLs (the library is not on npm); `@adtrue/lint` (dev) gives the `adtrue-ui` command (check, init) and the Stylelint / ESLint configs:",
    allTitle: "Every file of this release",
    aiTitle: "For the project's AI",
    ai: "After installing, run this once at the repository root so the project's AI follows AdTRUE UI (see For AI):",
    older: `Earlier versions: [GitHub Releases](${releases}).`,
    license: "The repository and releases can be viewed and downloaded publicly, but **no license to reuse them is granted**: copyright ATT Vietnam.",
  },
};

function download(lang: "vi" | "en"): string {
  const t = T[lang];
  const install = ["react", "css", "js", "icons"].map((p) => url(tarballName(p as (typeof PACKAGES)[number], v)));
  return [
    "---",
    `title: ${t.title}`,
    `description: "${t.desc}"`,
    "---",
    "",
    t.desc,
    "",
    `## ${t.zipTitle}`,
    "",
    t.zip,
    "",
    `## ${t.npmTitle}`,
    "",
    t.npm,
    "",
    "```bash",
    `pnpm add ${install.join(" \\\n  ")}`,
    `pnpm add -D ${url(tarballName("lint", v))}`,
    "```",
    "",
    `## ${t.aiTitle}`,
    "",
    t.ai,
    "",
    "```bash",
    "pnpm exec adtrue-ui init",
    "```",
    "",
    `## ${t.allTitle}`,
    "",
    ...[...PACKAGES.map((p) => tarballName(p, v)), zipName(v)].map((f) => `- [${f}](${url(f)})`),
    "",
    t.older,
    "",
    t.license,
    "",
  ].join("\n");
}

function changelog(lang: "vi" | "en"): string {
  const body = readFileSync(join(repo, "CHANGELOG.md"), "utf8").replace(/^# .*\n/, "").trim();
  const head = lang === "vi" ? ["---", "title: Nhật ký thay đổi", "---"] : ["---", "title: Changelog", "---", "", ":::note", "This page is in Vietnamese.", ":::"];
  return [...head, "", body, ""].join("\n");
}

for (const [lang, dir] of [["vi", docs], ["en", join(docs, "en")]] as const) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "download.md"), download(lang));
  writeFileSync(join(dir, "changelog.md"), changelog(lang));
}
console.log(`docs: download and changelog pages for ${v}`);
