import { execFileSync } from "node:child_process";
import { processError, renderTimeout } from "./timeout";

/** Runs a PHP render script; a PHP error (syntax, fatal) or a timeout is a thrown error with PHP's message. */
export function php(script: string, args: string[]): string {
  try {
    return execFileSync("php", ["-d", "display_errors=stderr", "-d", "error_reporting=E_ALL", script, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: renderTimeout() });
  } catch (e) {
    throw processError("PHP", e);
  }
}
