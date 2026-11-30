import { CodeBlock } from "@adtrue/react";

export default function Example() {
  return (
    <CodeBlock id="cb-3" lang="Bash" codeProps={{ "data-at-longtext": "" } as object} code="adtrue-ui check sites/all/themes/adtrue_tabler/templates --migrate --format json > report-tabler-migration-progress-2026-11-30.json" />
  );
}
