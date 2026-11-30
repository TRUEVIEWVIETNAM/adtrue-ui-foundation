"use client";
import type { HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export type FeedbackValue = "up" | "down" | null;
export interface FeedbackProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  value?: FeedbackValue;
  defaultValue?: FeedbackValue;
  onValueChange?: (value: FeedbackValue) => void;
  label?: string;
  upLabel?: string;
  downLabel?: string;
}
/** Thumbs up / down on an answer; pressing the pressed one clears the vote. */
export function Feedback({ value, defaultValue = null, onValueChange, label = "Đánh giá câu trả lời", upLabel = "Hữu ích", downLabel = "Chưa đúng", className, ...rest }: FeedbackProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as FeedbackValue) });
  useControlledValue(node, value, rev);
  const v = value !== undefined ? value : defaultValue;
  return (
    <div ref={ref} className={cx("at-feedback", className)} role="group" aria-label={label} data-at-feedback="" {...rest}>
      <button className="at-icon-btn at-icon-btn--sm at-feedback__up" type="button" aria-pressed={v === "up"} aria-label={upLabel}>
        <Icon name="thumb_up" size={16} />
      </button>
      <button className="at-icon-btn at-icon-btn--sm at-feedback__down" type="button" aria-pressed={v === "down"} aria-label={downLabel}>
        <Icon name="thumb_down" size={16} />
      </button>
    </div>
  );
}
