import { FileUpload } from "@adtrue/react";

declare global {
  interface Window { __files: string[][] }
}

export default function Fixture() {
  window.__files ??= [];
  return <FileUpload id="up" name="files" accept="image/png" maxSize={1000} multiple hint="PNG ≤ 1 KB" onFilesChange={(fs) => window.__files.push(fs.map((f) => f.name))} />;
}
