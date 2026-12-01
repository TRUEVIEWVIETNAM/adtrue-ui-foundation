import type { HTMLAttributes, MouseEventHandler, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface ProposalProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  titleId: string;
  title: ReactNode;
  reason: ReactNode;
  scope?: ReactNode;
  /** Decided: buttons are disabled and `result` is shown. */
  state?: "approved" | "rejected";
  result?: ReactNode;
  approveLabel?: ReactNode;
  rejectLabel?: ReactNode;
  onApprove?: MouseEventHandler<HTMLButtonElement>;
  onReject?: MouseEventHandler<HTMLButtonElement>;
  titleProps?: HTMLAttributes<HTMLHeadingElement>;
}
/** The assistant proposes a change that needs human approval. Act only after Approve. */
export function Proposal({ titleId, title, reason, scope, state, result, approveLabel = "Duyệt", rejectLabel = "Bỏ qua", onApprove, onReject, titleProps, className, ...rest }: ProposalProps) {
  return (
    <section className={cx("at-proposal", className)} data-state={state} aria-labelledby={titleId} {...rest}>
      <h3 className="at-proposal__title" id={titleId} {...titleProps}>{title}</h3>
      <p className="at-proposal__reason">{reason}</p>
      {scope != null && <p className="at-proposal__scope">{scope}</p>}
      <div className="at-proposal__actions">
        <button className="at-btn at-btn--filled at-btn--sm" type="button" disabled={!!state} onClick={onApprove}>{approveLabel}</button>
        <button className="at-btn at-btn--subtle at-btn--gray at-btn--sm" type="button" disabled={!!state} onClick={onReject}>{rejectLabel}</button>
      </div>
      {state != null && result != null && (
        <p className="at-proposal__result" role="status">
          <Icon name={state === "approved" ? "circle-check" : "x"} size={16} />
          {result}
        </p>
      )}
    </section>
  );
}
