import type { ComponentType, ReactNode } from "react";

/** Server component: one section per example, with a heading for navigation. */
export function KitchenSink({ title, nav, examples }: { title: string; nav: ReactNode; examples: { name: string; title: string; Example: ComponentType }[] }) {
  return (
    <main className="at-container" style={{ paddingBlock: "var(--at-space-6)" }}>
      <header className="at-page-header">
        <div className="at-page-header__main">
          <h1 className="at-page-header__title">{title}</h1>
          <p className="at-page-header__description">{nav}</p>
        </div>
      </header>
      {examples.map(({ name, title: t, Example }) => (
        <section key={name} id={name} aria-labelledby={`${name}-h`} style={{ marginBlockEnd: "var(--at-space-8)" }}>
          <h2 id={`${name}-h`}>{t}</h2>
          <Example />
        </section>
      ))}
    </main>
  );
}
