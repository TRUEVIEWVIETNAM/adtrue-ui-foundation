import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { inputLock, type LockProps } from "../utils/lock";

export type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "readOnly"> & LockProps;

/** Pick a value within a range (native range input). */
export function Slider({ readOnly, invalid, className, ...rest }: SliderProps) {
  return <input className={cx("at-slider", className)} type="range" {...inputLock({ readOnly, invalid })} {...rest} />;
}
