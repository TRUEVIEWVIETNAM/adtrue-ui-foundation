import type { ReactNode } from "react";

export const metadata = { title: "AdTRUE UI · Next.js demo" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue-reset.css`} />
        <link rel="stylesheet" href={`${process.env.ADTRUE_UI_BASE}/adtrue.css`} />
      </head>
      <body className="at-root">{children}</body>
    </html>
  );
}
