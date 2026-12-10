import { colorSchemeScript } from "@adtrue/js/scheme";

/**
 * Put in <head> (Next: app/layout.tsx) so the stored light / dark choice applies before the first paint.
 * Same code as adtrue-scheme.js. Next also needs suppressHydrationWarning on <html>, since the script sets data-theme there.
 */
export function ColorSchemeScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />;
}
export { getColorScheme, setColorScheme } from "@adtrue/js/scheme";
