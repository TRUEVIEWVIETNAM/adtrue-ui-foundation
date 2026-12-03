import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface AttachmentProps extends HTMLAttributes<HTMLLIElement> {
  name: string;
  /** Human size ("24 KB"). */
  size: string;
  /** File-type icon (ignored when `thumb` is set). */
  /** File-type icon: sprite name, or an icon element. */
  kind?: IconSource;
  /** Image preview URL. */
  thumb?: string;
  /** Upload progress 0–100. */
  progress?: number;
  /** Show the remove button (default true). */
  removable?: boolean;
  removeLabel?: string;
  removeProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  nameProps?: HTMLAttributes<HTMLSpanElement>;
}
/** A file attached to a question. Put it in an AttachmentList. */
export function Attachment({ name, size, kind = "file", thumb, progress, removable = true, removeLabel, removeProps, nameProps, className, ...rest }: AttachmentProps) {
  return (
    <li className={cx("at-attachment", thumb && "at-attachment--image", className)} {...rest}>
      {thumb ? (
        <img className="at-attachment__thumb" src={thumb} alt="" />
      ) : (
        <span className="at-attachment__icon" aria-hidden="true">{renderIcon(kind, 20)}</span>
      )}
      <span className="at-attachment__name" {...nameProps}>{name}</span>
      <span className="at-attachment__size">{size}</span>
      {progress != null && (
        <span
          className="at-progress at-attachment__progress"
          role="progressbar"
          aria-label={`Đang tải ${name}`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ ["--at-progress" as string]: `${progress}%` } as CSSProperties}
        >
          <span className="at-progress__bar" />
        </span>
      )}
      {removable && (
        <button className="at-icon-btn at-icon-btn--sm at-attachment__remove" type="button" aria-label={removeLabel ?? `Bỏ ${name}`} {...removeProps}>
          <Icon name="x" size={16} />
        </button>
      )}
    </li>
  );
}
/** List of attachments. Give it aria-label ("File đính kèm"). */
export const AttachmentList = part("at-attachment__list", "ul", "AttachmentList");
