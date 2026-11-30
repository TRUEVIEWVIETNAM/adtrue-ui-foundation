import { generated, type Behavior } from "../core";

/** Distance from the bottom (px) that still counts as "reading the latest message". */
const NEAR_BOTTOM = 48;

/**
 * Chat log: follows new messages only while the reader is at the bottom; otherwise shows a
 * "new messages" button instead of yanking the scroll position.
 */
export const chat: Behavior = {
  name: "chat",
  selector: "[data-at-chat]",
  attach(el) {
    const log = el.querySelector<HTMLElement>(".at-chat__log");
    if (!log) return;
    const vi = (el.closest("[lang]")?.getAttribute("lang") || "vi").startsWith("vi");
    const jump = generated(document.createElement("button"));
    jump.type = "button";
    jump.className = "at-btn at-btn--secondary at-btn--sm at-chat__jump";
    jump.textContent = vi ? "Tin mới" : "New messages";
    jump.hidden = true;
    log.after(jump);

    const gap = () => log.scrollHeight - log.scrollTop - log.clientHeight;
    let atBottom = true;
    const toBottom = () => {
      jump.hidden = true; // first: hiding it changes the log's height
      log.scrollTop = log.scrollHeight;
      atBottom = true;
    };
    const onScroll = () => {
      atBottom = gap() <= NEAR_BOTTOM;
      if (atBottom) jump.hidden = true;
    };
    const observer = new MutationObserver(() => {
      if (atBottom) toBottom();
      else jump.hidden = false;
    });
    log.addEventListener("scroll", onScroll);
    jump.addEventListener("click", toBottom);
    observer.observe(log, { childList: true, subtree: true, characterData: true });
    toBottom();
    return () => {
      observer.disconnect();
      log.removeEventListener("scroll", onScroll);
      jump.remove();
    };
  },
};
