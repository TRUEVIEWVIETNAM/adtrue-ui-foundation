import { FileUpload } from "@adtrue/react";

export default function Example() {
  return <FileUpload id="up-3" name="files" accept="video/mp4,image/png" maxSize={5242880} multiple hint="MP4 hoặc PNG, tối đa 5 MB" textProps={{ "data-at-longtext": "" } as object} />;
}
