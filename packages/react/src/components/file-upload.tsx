"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { useBehavior } from "../utils/use-behavior";

export interface FileUploadProps {
  id: string;
  name?: string;
  accept?: string;
  /** Bytes. */
  maxSize?: number;
  multiple?: boolean;
  /** Zone text; the default includes a "chọn file" link-style span. */
  text?: ReactNode;
  hint?: ReactNode;
  listLabel?: string;
  /** All accepted files after each add or remove (rejected files never appear). */
  onFilesChange?: (files: File[]) => void;
  textProps?: HTMLAttributes<HTMLSpanElement>;
  /** Disabled: the zone is muted, opens no picker and ignores drops. */
  disabled?: boolean;
  required?: boolean;
  /** Wrong or missing file (aria-invalid): danger border on the zone. Point aria-describedby at the at-field__error. */
  invalid?: boolean;
  /** Extra ids added after the hint and the built-in error (e.g. an at-field__error). */
  "aria-describedby"?: string;
}
/** Drop zone with type/size checks and a file list with progress. */
export function FileUpload({ id, name, accept, maxSize, multiple, text, hint, listLabel = "File đã chọn", onFilesChange, textProps, disabled, required, invalid, "aria-describedby": describedBy }: FileUploadProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onFilesChange?.(v as File[]) });
  return (
    <div ref={ref} className="at-upload" data-at-upload="" data-max-size={maxSize}>
      <label className="at-upload__zone" htmlFor={id}>
        <Icon name="upload" size={24} />
        <span className="at-upload__text" {...textProps}>
          {text ?? (
            <>
              Kéo thả file vào đây hoặc <span className="at-upload__browse">chọn file</span>
            </>
          )}
        </span>
        {hint != null && <span className="at-upload__hint" id={`${id}-hint`}>{hint}</span>}
      </label>
      <input className="at-upload__input" id={id} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} required={required} aria-invalid={invalid ? true : undefined} aria-describedby={[hint != null && `${id}-hint`, `${id}-err`, describedBy].filter(Boolean).join(" ")} />
      <p className="at-upload__error" id={`${id}-err`} role="alert" hidden />
      <ul className="at-upload__list" aria-label={listLabel} />
    </div>
  );
}
