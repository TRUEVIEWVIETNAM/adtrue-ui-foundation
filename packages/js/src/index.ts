import { define, init } from "./core";
import { menu, popover } from "./behaviors/details-overlay";
import { combobox } from "./behaviors/combobox";
import { command } from "./behaviors/command";
import { datepicker } from "./behaviors/datepicker";
import { daterange } from "./behaviors/daterange";
import { multiselect } from "./behaviors/multiselect";
import { timepicker } from "./behaviors/timepicker";
import { upload } from "./behaviors/upload";
import { dialog } from "./behaviors/dialog";
import { search } from "./behaviors/search";
import { shell } from "./behaviors/shell";
import { table } from "./behaviors/table";
import { tabs } from "./behaviors/tabs";
import { toastBehavior } from "./behaviors/toast";
import { tooltip } from "./behaviors/tooltip";
import { tree } from "./behaviors/tree";

for (const b of [shell, search, table, menu, popover, tooltip, dialog, toastBehavior, tabs, tree, command, combobox, multiselect, timepicker, datepicker, daterange, upload]) define(b);

export { define, destroy, init } from "./core";
export type { Behavior } from "./core";
export { focusable, restoreFocus, trapFocus } from "./focus";
export { toast, type ToastOptions } from "./behaviors/toast";
export { fold } from "./text";
export const version = "0.1.0";

if (typeof document !== "undefined" && !document.documentElement.hasAttribute("data-at-manual")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init(document));
  else queueMicrotask(() => init(document));
}
