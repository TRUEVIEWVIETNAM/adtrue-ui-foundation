/** Longest a render (PHP, Go, TSX) may run before it counts as failed (EVAL_RENDER_TIMEOUT_MS, default 60 s). */
export const renderTimeout = () => Number(process.env.EVAL_RENDER_TIMEOUT_MS ?? 60_000);

/** Message for a failed child process: timeouts say so, otherwise stderr / stdout / message. */
export function processError(label: string, e: unknown): Error {
  const err = e as { code?: string; signal?: string; stderr?: string; stdout?: string; message: string };
  if (err.code === "ETIMEDOUT" || err.signal === "SIGTERM") return new Error(`${label}: timed out after ${renderTimeout()} ms`);
  return new Error(`${label}: ${(err.stderr || err.stdout || err.message).trim().split("\n").filter((l) => l.trim() && !l.startsWith("    at ")).slice(0, 4).join(" | ")}`);
}
