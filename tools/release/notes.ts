/** The body of `## <version>` in CHANGELOG.md (up to the next `## `), trimmed. */
export function releaseNotes(changelog: string, version: string): string {
  const lines = changelog.split("\n");
  const start = lines.findIndex((l) => l === `## ${version}` || l.startsWith(`## ${version} `));
  if (start < 0) throw new Error(`CHANGELOG.md has no section for ${version}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

// `tsx tools/release/notes.ts <version>`: prints that version's notes (used by the release workflow).
if (process.argv[1]?.endsWith("notes.ts") && process.argv[2]) {
  const { readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  process.stdout.write(releaseNotes(readFileSync(join(import.meta.dirname, "..", "..", "CHANGELOG.md"), "utf8"), process.argv[2]) + "\n");
}
