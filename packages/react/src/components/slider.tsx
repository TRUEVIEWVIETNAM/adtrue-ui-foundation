import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";

/** Pick a value within a range (native range input). */
export function Slider({ className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input className={cx("at-slider", className)} type="range" {...rest} />;
}
