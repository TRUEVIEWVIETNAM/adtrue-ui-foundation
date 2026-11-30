import { StrictMode, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { examples } from "./examples.gen";

// Test harness for React examples: /react.html?c=<component>&f=<file>&theme=light|dark&long=1
const q = new URLSearchParams(location.search);
document.documentElement.setAttribute("data-theme", q.get("theme") || "light");
const key = `${q.get("c")}/${(q.get("f") || "").replace(/\.html$/, "")}`;
const main = document.querySelector("main")!;

function App({ Example }: { Example: ComponentType }) {
  const [, setCount] = useState(0);
  (window as unknown as { __rerender: () => void }).__rerender = () => setCount((n) => n + 1);
  return <Example />;
}

const load = examples[key];
if (!load) main.setAttribute("data-ready", "");
else
  load().then(({ default: Example }) => {
    const root = createRoot(main);
    // Commit synchronously so the page is only marked ready once React's DOM (and behaviors) exist.
    flushSync(() =>
      root.render(
        <StrictMode>
          <App Example={Example} />
        </StrictMode>,
      ),
    );
    requestAnimationFrame(() => {
      if (q.get("long") === "1") main.querySelectorAll("[data-at-longtext]").forEach((el) => (el.textContent = "Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)"));
      main.setAttribute("data-ready", "");
    });
  });
