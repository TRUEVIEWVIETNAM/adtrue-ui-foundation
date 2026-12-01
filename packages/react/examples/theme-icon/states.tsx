import { ThemeIcon } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-3">
      <ThemeIcon icon="photo-video" size="sm" variant="light" />
      <ThemeIcon icon="photo-video" variant="light" />
      <ThemeIcon icon="photo-video" size="lg" variant="light" />
      <ThemeIcon icon="bell" variant="light" color="success" />
      <ThemeIcon icon="bell" variant="light" color="warning" />
      <ThemeIcon icon="bell" variant="light" color="info" />
      <ThemeIcon icon="bell" variant="light" color="gray" />
    </p>
  );
}
