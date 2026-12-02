import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export type InitTarget = "agents" | "claude" | "cursor";

export interface InitOptions {
  /** Project root. */
  cwd: string;
  /** The ai/ folder as the project's AI should read it, relative to cwd (e.g. "vendor/adtrue-ui/ai"). */
  aiDir: string;
  /** Folder holding the starter kit (ai/consumer of the release). */
  kitDir: string;
  /** Command the project runs this CLI with (default `adtrue-ui`), e.g. `pnpm exec adtrue-ui`. */
  cliCmd?: string;
  /** Command the project runs to check files (default `<cliCmd> check`). */
  checkCmd?: string;
  targets: InitTarget[];
}

const START = "<!-- adtrue-ui:start -->";
const END = "<!-- adtrue-ui:end -->";

const FILES: Record<InitTarget, { from: string; to: string }> = {
  agents: { from: "AGENTS.md", to: "AGENTS.md" },
  claude: { from: "skills/adtrue-ui/SKILL.md", to: ".claude/skills/adtrue-ui/SKILL.md" },
  cursor: { from: "cursor/adtrue-ui.mdc", to: ".cursor/rules/adtrue-ui.mdc" },
};

/** Copies the starter kit into a project. AGENTS.md gets a marked block (replaced on re-run); the rest of the file is kept. */
export function init(opts: InitOptions): { written: string[]; updated: string[] } {
  const aiDir = opts.aiDir.replace(/\\/g, "/").replace(/\/$/, "");
  const cli = opts.cliCmd ?? opts.checkCmd?.replace(/ check$/, "") ?? "adtrue-ui";
  const written: string[] = [];
  const updated: string[] = [];
  for (const t of opts.targets) {
    const { from, to } = FILES[t];
    const body = readFileSync(join(opts.kitDir, from), "utf8")
      .replaceAll("{{AI_DIR}}", aiDir)
      .replaceAll("{{CLI}} check", opts.checkCmd ?? `${cli} check`)
      .replaceAll("{{CHECK_CMD}}", opts.checkCmd ?? `${cli} check`)
      .replaceAll("{{CLI}}", cli);
    const dest = join(opts.cwd, to);
    mkdirSync(dirname(dest), { recursive: true });
    const existed = existsSync(dest);
    if (t === "agents") {
      const block = `${START}\n${body.trim()}\n${END}\n`;
      const old = existed ? readFileSync(dest, "utf8") : "";
      const s = old.indexOf(START);
      const e = old.indexOf(END, s);
      // A start marker without an end marker (a half-deleted block) is replaced up to the end of the file.
      const next =
        s >= 0 ? old.slice(0, s) + block + (e > s ? old.slice(e + END.length).replace(/^\n/, "") : "") : old ? `${old.replace(/\n*$/, "\n\n")}${block}` : block;
      writeFileSync(dest, next);
    } else {
      writeFileSync(dest, body);
    }
    (existed ? updated : written).push(to);
  }
  return { written, updated };
}
