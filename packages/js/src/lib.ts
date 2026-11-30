import { define } from "./core";
import { combobox } from "./behaviors/combobox";
import { command } from "./behaviors/command";
import { datepicker } from "./behaviors/datepicker";
import { daterange } from "./behaviors/daterange";
import { menu, popover } from "./behaviors/details-overlay";
import { dialog, dialogElement } from "./behaviors/dialog";
import { multiselect } from "./behaviors/multiselect";
import { search } from "./behaviors/search";
import { shell } from "./behaviors/shell";
import { table } from "./behaviors/table";
import { tabs } from "./behaviors/tabs";
import { timepicker } from "./behaviors/timepicker";
import { toastBehavior } from "./behaviors/toast";
import { tooltip } from "./behaviors/tooltip";
import { tree } from "./behaviors/tree";
import { upload } from "./behaviors/upload";

for (const b of [shell, search, table, menu, popover, tooltip, dialog, dialogElement, toastBehavior, tabs, tree, command, combobox, multiselect, timepicker, datepicker, daterange, upload]) define(b);

export { define, destroy, emit, init, setOpen, setValue } from "./core";
export type { Behavior, Controller } from "./core";
export { focusable, restoreFocus, trapFocus } from "./focus";
export { toast, type ToastOptions } from "./behaviors/toast";
export { fold } from "./text";
export const version = "0.2.0";
