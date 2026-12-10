"use client";
import type { HTMLAttributes } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import type { ColorScheme } from "@adtrue/js/scheme";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export type { ColorScheme };

const SCHEMES: { value: ColorScheme; icon: IconName }[] = [
  { value: "light", icon: "sun" },
  { value: "dark", icon: "moon" },
  { value: "system", icon: "device-desktop" },
];

export interface ColorSchemeToggleProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "onChange" | "onToggle"> {
  /** Accessible name of the trigger and the menu. Default "Giao diện". */
  label?: string;
  /** Item labels. Default "Sáng", "Tối", "Theo hệ thống". */
  labels?: Partial<Record<ColorScheme, string>>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The user picked another scheme (already applied and stored). */
  onChange?: (value: ColorScheme) => void;
}

const DEFAULT_LABELS: Record<ColorScheme, string> = { light: "Sáng", dark: "Tối", system: "Theo hệ thống" };

/**
 * Light / Dark / System menu for the topbar, right before the account menu. Hidden until @adtrue/js runs;
 * pair it with <ColorSchemeScript /> in <head>. Set the scheme from code with setColorScheme() from @adtrue/js/lib.
 */
export function ColorSchemeToggle({ label = "Giao diện", labels, open, defaultOpen, onOpenChange, onChange, className, ...rest }: ColorSchemeToggleProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange, onChange: (v) => onChange?.(v as ColorScheme) });
  useControlledOpen(node, open, rev);
  const text = { ...DEFAULT_LABELS, ...labels };
  return (
    <details
      ref={ref}
      className={cx("at-menu at-menu--end at-scheme", className)}
      data-at-menu=""
      data-at-scheme=""
      data-at-js-only=""
      hidden
      open={open ?? defaultOpen}
      {...rest}
    >
      <summary className="at-menu__trigger at-topbar__action" aria-haspopup="menu" aria-label={label}>
        {SCHEMES.map((s) => (
          <Icon key={s.value} name={s.icon} size={20} className={`at-scheme__icon at-scheme__icon--${s.value}`} />
        ))}
      </summary>
      <div className="at-menu__content" role="menu" aria-label={label}>
        {SCHEMES.map((s) => (
          <button key={s.value} className="at-menu__item" type="button" role="menuitemradio" aria-checked="false" data-at-scheme-value={s.value}>
            <Icon name={s.icon} size={16} />
            {text[s.value]}
            <Icon name="check" size={16} className="at-scheme__check" />
          </button>
        ))}
      </div>
    </details>
  );
}
