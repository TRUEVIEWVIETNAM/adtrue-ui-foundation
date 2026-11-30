import type { HTMLAttributes } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface FileCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Id of the file name (the download link is described by it). */
  id: string;
  name: string;
  /** "Excel", "CSV", "PDF". */
  format: string;
  size: string;
  href: string;
  icon?: IconName;
  downloadLabel?: string;
  nameProps?: HTMLAttributes<HTMLParagraphElement>;
}
/** A file the assistant produced, with a download link. */
export function FileCard({ id, name, format, size, href, icon = "description", downloadLabel = "Tải về", nameProps, className, ...rest }: FileCardProps) {
  return (
    <div className={cx("at-file-card", className)} {...rest}>
      <span className="at-file-card__icon" aria-hidden="true"><Icon name={icon} size={24} /></span>
      <div className="at-file-card__text">
        <p className="at-file-card__name" id={id} {...nameProps}>{name}</p>
        <p className="at-file-card__meta">{format} · {size}</p>
      </div>
      <a className="at-btn at-btn--secondary at-btn--sm at-file-card__action" href={href} download="" aria-describedby={id}>
        <Icon name="download" size={16} />
        <span className="at-btn__label">{downloadLabel}</span>
      </a>
    </div>
  );
}
