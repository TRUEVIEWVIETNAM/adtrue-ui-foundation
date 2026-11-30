import { useState } from "react";
import { Toast, Toaster } from "@adtrue/react";

declare global {
  interface Window { __hideFlash: () => void }
}

/** A React-owned flash toast: closing it must not break React when the parent later removes it. */
export default function Fixture() {
  const [flash, setFlash] = useState(true);
  window.__hideFlash = () => setFlash(false);
  return (
    <>
      <p id="alive">{flash ? "flash" : "no flash"}</p>
      <Toaster>{flash && <Toast status="success">Đã lưu</Toast>}</Toaster>
    </>
  );
}
