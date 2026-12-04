import type { HTMLAttributes } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface FileCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Id of the file name (the download link is described by it). */
  id: string;
  name: string;
  /** "Excel", "CSV", "PDF". */
  format: string;
  size: string;
  href: string;
  /** Sprite name, or an icon element. */
  icon?: IconSource;
  downloadLabel?: string;
  /** Icon-only download button (named by `downloadLabel`), for tight places such as a chat answer. */
  compact?: boolean;
  nameProps?: HTMLAttributes<HTMLParagraphElement>;
}
/** A file the assistant produced, with a download link. */
export function FileCard({ id, name, format, size, href, icon = "file-text", downloadLabel = "Tải về", compact = false, nameProps, className, ...rest }: FileCardProps) {
  return (
    <div className={cx("at-file-card", className)} {...rest}>
      <span className="at-file-card__icon at-theme-icon at-theme-icon--light" aria-hidden="true">{renderIcon(icon, 20)}</span>
      <div className="at-file-card__text">
        <p className="at-file-card__name" id={id} {...nameProps}>{name}</p>
        <p className="at-file-card__meta">{format} · {size}</p>
      </div>
      {compact ? (
        <a className="at-icon-btn at-icon-btn--sm at-file-card__action" href={href} download="" aria-label={downloadLabel} aria-describedby={id}>
          <Icon name="download" size={16} />
        </a>
      ) : (
        <a className="at-btn at-btn--sm at-file-card__action" href={href} download="" aria-describedby={id}>
          <Icon name="download" size={16} />
          <span className="at-btn__label">{downloadLabel}</span>
        </a>
      )}
    </div>
  );
}
