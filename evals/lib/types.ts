export interface RenderedPage {
  name: string;
  html: string;
}
export interface CriterionResult {
  pass: boolean;
  details: string[];
}
export interface GradeContext {
  /** The agent's output folder as given. */
  out: string;
  /** Copy of `out` inside evals/.work/, so imports like @adtrue/react resolve from evals/node_modules. */
  work: string;
  pages: RenderedPage[];
  renderError?: string;
  /** Checker command (default: packages/lint/src/cli.ts through tsx). */
  cli?: string[];
}
export interface Criterion {
  name: string;
  run(ctx: GradeContext): Promise<CriterionResult>;
}
export interface EvalTask {
  id: string;
  /** Demo screen to compare screenshots with (apps/demo-html/screens/<demo>.html). */
  demo: string;
  /** Globs (relative to the output folder) of the files the agent writes. */
  sources: string[];
  render(work: string): Promise<RenderedPage[]>;
  /** The task's fixture folder, source of `locked` files. */
  fixtureDir?: string;
  /** Harness files (relative to the fixture) the agent must not change: copied back over the output before rendering. */
  locked?: string[];
  criteria: Criterion[];
}
export interface GradeReport {
  task: string;
  pass: boolean;
  criteria: { name: string; pass: boolean; details: string[] }[];
}
