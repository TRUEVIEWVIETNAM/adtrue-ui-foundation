/** Modifier classes for the Mantine-style axes, in a fixed order: variant, color, size (md has no modifier). */
export function toneClasses(root: string, variant?: string, color?: string, size?: string): string {
  return [variant && `${root}--${variant}`, color && `${root}--${color}`, size && size !== "md" && `${root}--${size}`].filter(Boolean).join(" ");
}
