import { ThemeIcon } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-3">
      <ThemeIcon icon="device-desktop" />
      <ThemeIcon icon="chart-bar" variant="light" />
      <ThemeIcon icon="check" variant="outline" color="success" />
      <ThemeIcon icon="alert-triangle" variant="light" color="danger" radius="full" />
    </p>
  );
}
