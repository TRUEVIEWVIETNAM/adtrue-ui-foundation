"use client";
import { createDialogComponent } from "./dialog";

/** Panel sliding from the right (400px; full screen on phones). Same props as Dialog plus `side`. */
export const Drawer = createDialogComponent("at-drawer", "Drawer");
