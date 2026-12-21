// Data states shared by the React twins of states.html (spec 2026-12-16-state-debt-design.md §8).
import { Icon } from "@adtrue/icons";
import type { ReactNode } from "react";

/** A load error in place of the data: danger alert with a Retry button inside its body. */
export function LoadError({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="at-alert at-alert--danger" role="alert">
      <Icon name="alert-circle" size={20} />
      <div className="at-alert__body">
        <p className="at-alert__title">{title}</p>
        <p className="at-alert__text">{children}</p>
        <button className="at-btn at-btn--sm" type="button">Thử lại</button>
      </div>
    </div>
  );
}
