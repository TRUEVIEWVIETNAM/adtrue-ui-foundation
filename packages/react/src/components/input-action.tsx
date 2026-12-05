"use client";
import type { ButtonHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

interface InputActionBase extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> {
  /** Icon-only button: the name is required. */
  "aria-label": string;
}

export type InputActionProps = InputActionBase &
  (
    | {
        /** Id of the input whose value is copied. */
        copy: string;
        reveal?: never;
      }
    | {
        copy?: never;
        /** Id of the input to show / mask (type password ↔ text). @adtrue/js draws the eye icon. */
        reveal: string;
      }
  );

/** Button inside an Input (`actions`): copy its value or show / mask it. Hidden until @adtrue/js runs. */
export function InputAction({ copy, reveal, className, ...rest }: InputActionProps) {
  const ref = useBehavior<HTMLButtonElement>();
  return (
    <button
      ref={ref}
      className={cx("at-input__action", className)}
      type="button"
      data-at-copy={copy}
      data-at-reveal={reveal}
      data-at-js-only=""
      hidden
      {...rest}
    >
      {copy != null ? <Icon name="copy" size={16} /> : null}
    </button>
  );
}
