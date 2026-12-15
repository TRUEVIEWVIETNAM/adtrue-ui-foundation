/**
 * Common front-end libraries projects copy into their tree, often without the license header that marks a
 * vendor file (old video.js, select2, daterangepicker). Matched on the file name, minus ".min" and a version.
 */
const LIBRARIES = new Set([
  "select2",
  "video-js",
  "video",
  "daterangepicker",
  "bootstrap-datepicker",
  "datepicker",
  "sumoselect",
  "jquery.sumoselect",
  "jquery.mcustomscrollbar",
  "jquery-ui",
  "bootstrap",
  "font-awesome",
  "slick",
  "slick-theme",
  "owl.carousel",
  "owl.theme.default",
  "moment",
  "chosen",
  "fullcalendar",
  "dropzone",
  "toastr",
  "sweetalert",
  "sweetalert2",
  "datatables",
  "jquery.datatables",
]);

/** True when the file's name (without folder, extension, ".min" and a version) is a common library's. */
export function isLibraryName(path: string): boolean {
  const base = path.split(/[\\/]/).pop()!.toLowerCase();
  const name = base
    .replace(/\.(?:css|scss|js|mjs|cjs)$/, "")
    .replace(/\.min$/, "")
    .replace(/[-.]v?\d+(?:\.\d+)*$/, "");
  return LIBRARIES.has(name);
}
