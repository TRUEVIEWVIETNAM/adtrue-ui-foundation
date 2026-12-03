import { isValidElement, type ReactElement } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import type { ComponentProps } from "react";

type IconSize = ComponentProps<typeof Icon>["size"];

/**
 * An icon prop: a name from the AdTRUE sprite, or any icon element the project brings
 * (e.g. <IconKey className="at-icon" stroke={1.5} /> from @tabler/icons-react).
 */
export type IconSource = IconName | ReactElement;

/** Draws a sprite name with <Icon>, or returns the element as is. */
export function renderIcon(icon: IconSource | null | undefined, size: IconSize) {
  if (icon == null) return null;
  return isValidElement(icon) ? icon : <Icon name={icon as IconName} size={size} />;
}
