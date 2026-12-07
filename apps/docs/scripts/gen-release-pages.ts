// Download and changelog pages (vi + en) from the release version, the asset names and CHANGELOG.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REPO, SUMS_NAME, assetNames, releaseUrl, runtimeZipName, tarballName, uiTarballName, zipName, PACKAGES } from "../../../tools/release/assets";
import { releaseVersion } from "../../../tools/version";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(app, "..", "..");
const docs = join(app, "src", "content", "docs");
const v = releaseVersion(repo);
const url = (f: string) => releaseUrl(v, f);
const releases = `https://github.com/${REPO}/releases`;

const T = {
  vi: {
    title: "Download",
    desc: `Phiên bản hiện tại: ${v}. Mỗi bản phát hành nằm trên GitHub Releases.`,
    oneTitle: "Cài bằng một lệnh",
    one: `Gói \`@adtrue/ui\` chứa đúng nội dung zip (CSS, JavaScript, font, icon, logo, tài liệu cho AI và bộ kiểm \`adtrue-ui\`) trong một tarball, không có phụ thuộc nào, nên cài không gọi npm registry. Dùng được cho mọi dự án có Node lúc build; dự án Go hay PHP có thể chép file từ \`node_modules/@adtrue/ui/\` vào thư mục tĩnh. Import theo tên: \`@adtrue/ui/adtrue.css\`, \`@adtrue/ui/adtrue.esm.js\`, \`@adtrue/ui/tokens.css\`, \`@adtrue/ui/tailwind.css\`, \`@adtrue/ui/sprite.svg\`.`,
    zipTitle: "Dự án render phía server (Drupal, Go, CodeIgniter, HTML tĩnh)",
    zip: `Tải [${zipName(v)}](${url(zipName(v))}), giải nén vào thư mục \`vendor/\` (hoặc \`public/\`) của dự án và nạp \`adtrue.min.css\` (\`adtrue.js\` nếu cần hành vi). Thư mục \`adtrue-ui-${v}/\` có \`VERSION\` và \`manifest.json\` (mã băm từng file) để biết đang dùng bản nào. Bộ kiểm tra chạy bằng \`node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check <đường dẫn>\`. Chỉ cần phần trang tải (CSS, JS, font, icon, logo; khoảng 0,6 MB) để commit vào repo thì lấy [${runtimeZipName(v)}](${url(runtimeZipName(v))}); \`${SUMS_NAME}\` có mã SHA-256 của mọi file trong bản phát hành (\`shasum -a 256 -c ${SUMS_NAME}\`).`,
    npmTitle: "Dự án Next.js / React",
    npm: "Cài thẳng từ URL tarball của bản phát hành (thư viện không đưa lên npm); `@adtrue/lint` (dev) có lệnh `adtrue-ui` (check, init) và cấu hình Stylelint / ESLint:",
    allTitle: "Mọi file của bản này",
    aiTitle: "Cho AI của dự án",
    ai: "Sau khi cài, chạy một lần ở gốc repo để AI của dự án làm theo AdTRUE UI (xem trang Cho AI):",
    upTitle: "Cập nhật lên bản mới",
    up: "Chạy ở gốc repo dự án. `outdated` so bản đang dùng với bản mới nhất trên GitHub Releases và in ghi chú phát hành ở giữa (mã thoát 1 nghĩa là có bản mới). `upgrade` đưa mọi gói `@adtrue/*` về cùng một phiên bản rồi cài; với dự án dùng zip, lệnh giải nén thư mục mới cạnh thư mục cũ và sửa đường dẫn trong template. Sau đó chạy `init` và `check --migrate` theo hướng dẫn lệnh in ra. Cũng có thể chỉ cần nói với AI của dự án \"kiểm tra và cập nhật AdTRUE UI\": bộ khởi động đã dạy AI các bước này.",
    upZip: "dự án dùng zip:",
    older: `Các bản trước: [GitHub Releases](${releases}).`,
    license: "Repo và bản phát hành xem, tải được công khai, nhưng **không cấp quyền dùng lại**: bản quyền thuộc ATT Việt Nam.",
  },
  en: {
    title: "Download",
    desc: `Current version: ${v}. Every release is on GitHub Releases.`,
    oneTitle: "One-command install",
    one: `The \`@adtrue/ui\` package holds exactly what the zip holds (CSS, JavaScript, fonts, icons, logo, AI docs and the \`adtrue-ui\` checker) in one tarball with no dependencies, so installing it never calls the npm registry. It suits any project with Node at build time; Go or PHP projects can copy files from \`node_modules/@adtrue/ui/\` into their static folder. Import by name: \`@adtrue/ui/adtrue.css\`, \`@adtrue/ui/adtrue.esm.js\`, \`@adtrue/ui/tokens.css\`, \`@adtrue/ui/tailwind.css\`, \`@adtrue/ui/sprite.svg\`.`,
    zipTitle: "Server-rendered projects (Drupal, Go, CodeIgniter, static HTML)",
    zip: `Download [${zipName(v)}](${url(zipName(v))}), unzip it into the project's \`vendor/\` (or \`public/\`) folder and load \`adtrue.min.css\` (and \`adtrue.js\` for behaviors). The \`adtrue-ui-${v}/\` folder has \`VERSION\` and \`manifest.json\` (a hash per file) so you know which version you run. Run the checker with \`node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check <path>\`. To commit only what pages load (CSS, JS, fonts, icons, logo; about 0.6 MB), take [${runtimeZipName(v)}](${url(runtimeZipName(v))}); \`${SUMS_NAME}\` holds the SHA-256 of every file of the release (\`shasum -a 256 -c ${SUMS_NAME}\`).`,
    npmTitle: "Next.js / React projects",
    npm: "Install straight from the release tarball URLs (the library is not on npm); `@adtrue/lint` (dev) gives the `adtrue-ui` command (check, init) and the Stylelint / ESLint configs:",
    allTitle: "Every file of this release",
    aiTitle: "For the project's AI",
    ai: "After installing, run this once at the repository root so the project's AI follows AdTRUE UI (see For AI):",
    upTitle: "Upgrade to a new version",
    up: "Run these at the project root. `outdated` compares the installed version with the latest on GitHub Releases and prints the release notes in between (exit code 1 means a newer release exists). `upgrade` moves every `@adtrue/*` package to one version and installs it; for zip projects it unzips the new folder next to the old one and repoints the templates. Then run `init` and `check --migrate` as it tells you. You can also just ask the project's AI to \"check and upgrade AdTRUE UI\": the starter kit teaches it these steps.",
    upZip: "zip projects:",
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
    `## ${t.oneTitle}`,
    "",
    t.one,
    "",
    "```bash",
    `npm i ${url(uiTarballName(v))}`,
    "npx --no-install adtrue-ui check <path>",
    "```",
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
    `## ${t.upTitle}`,
    "",
    t.up,
    "",
    "```bash",
    "pnpm exec adtrue-ui outdated",
    "pnpm exec adtrue-ui upgrade",
    `# ${t.upZip} node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs outdated | upgrade`,
    "```",
    "",
    `## ${t.allTitle}`,
    "",
    ...assetNames(v).map((f) => `- [${f}](${url(f)})`),
    "",
    t.older,
    "",
    t.license,
    "",
  ].join("\n");
}

function changelog(lang: "vi" | "en"): string {
  const body = readFileSync(join(repo, "CHANGELOG.md"), "utf8").replace(/^# .*\n/, "").trim();
  const head = lang === "vi" ? ["---", "title: Changelog", "---"] : ["---", "title: Changelog", "---", "", ":::note", "This page is in Vietnamese.", ":::"];
  return [...head, "", body, ""].join("\n");
}

for (const [lang, dir] of [["en", docs], ["vi", join(docs, "vi")]] as const) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "download.md"), download(lang));
  writeFileSync(join(dir, "changelog.md"), changelog(lang));
}
console.log(`docs: download and changelog pages for ${v}`);
