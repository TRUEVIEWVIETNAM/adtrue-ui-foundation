import type { ReactNode } from "react";
import { ColorSchemeScript } from "@adtrue/react";

export const metadata = { title: "AdTRUE UI · Next.js demo" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head script sets data-theme on <html> before React hydrates.
    <html lang="vi" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue-reset.css`} />
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue.css`} />
      </head>
      <body className="at-root">{children}</body>
    </html>
  );
}
