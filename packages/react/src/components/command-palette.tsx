"use client";
import type { ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { useBehavior } from "../utils/use-behavior";

export interface CommandItem {
  group?: string;
  label: string;
  href: string;
}
export interface CommandPaletteProps {
  id: string;
  items: CommandItem[];
  /** Search page the trigger links to without JS. */
  searchHref: string;
  /** Trigger content (after the search icon). */
  triggerLabel: ReactNode;
  /** Dialog name. */
  label?: string;
  inputLabel?: string;
  placeholder?: string;
  emptyText?: string;
  shortcut?: string;
}
/** Quick search for pages and actions (Ctrl/⌘+K). Without JS the trigger is a link to the search page. */
export function CommandPalette({ id, items, searchHref, triggerLabel, label = "Tìm nhanh", inputLabel = "Tìm trang, màn hình, thao tác", placeholder = "Tìm trang, màn hình, thao tác…", emptyText = "Không có kết quả.", shortcut = "Ctrl K" }: CommandPaletteProps) {
  const ref = useBehavior<HTMLDialogElement>();
  return (
    <>
      <a className="at-command__trigger at-btn at-btn--secondary" href={searchHref} data-at-command-open={id}>
        <Icon name="search" size={16} />
        {triggerLabel}
        <kbd className="at-command__kbd">{shortcut}</kbd>
      </a>
      <dialog ref={ref} className="at-command" id={id} aria-label={label} data-at-command="" data-at-js-only="">
        <div className="at-command__search">
          <Icon name="search" size={20} />
          <input className="at-command__input" type="text" role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-label={inputLabel} placeholder={placeholder} />
        </div>
        <ul className="at-command__list" id={`${id}-list`} role="listbox" aria-label="Kết quả" />
        <p className="at-command__empty" hidden>
          {emptyText}
        </p>
        <script type="application/json" data-at-command-items="" dangerouslySetInnerHTML={{ __html: scriptJson(items) }} />
      </dialog>
    </>
  );
}

/** JSON safe inside <script>: escape "<" and the JS line separators. */
function scriptJson(v: unknown): string {
  return JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
