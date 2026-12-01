"use client";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";
import { useBehavior } from "../utils/use-behavior";
import { DialogTrigger } from "./dialog";

export interface ChatProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  titleId: string;
  /** Icon buttons in the header (new conversation, history). */
  tools?: ReactNode;
  /** "panel": borderless, to fill a Drawer. */
  variant?: "page" | "panel";
  titleProps?: HTMLAttributes<HTMLHeadingElement>;
}
/** The assistant conversation. Children: ChatLog, then ChatFoot (Composer + ChatNote). */
export function Chat({ title, titleId, tools, variant = "page", titleProps, className, children, ...rest }: ChatProps) {
  const ref = useBehavior<HTMLElement>();
  return (
    <section ref={ref} className={cx("at-chat", variant === "panel" && "at-chat--panel", className)} aria-labelledby={titleId} data-at-chat="" {...rest}>
      <header className="at-chat__head">
        <h2 className="at-chat__title" id={titleId} {...titleProps}>{title}</h2>
        {tools != null && <div className="at-chat__tools">{tools}</div>}
      </header>
      {children}
    </section>
  );
}

export interface ChatLogProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * An answer is still arriving: the log is aria-busy so screen readers read the finished answer,
   * not every chunk. Inside Chat the behavior also sets this from any Message with `streaming`.
   */
  streaming?: boolean;
}
/** Message log: role="log" with polite announcements; follows new messages only while the reader is at the bottom. */
export function ChatLog({ streaming, className, ...rest }: ChatLogProps) {
  return <div className={cx("at-chat__log", className)} role="log" aria-live="polite" aria-label="Hội thoại" tabIndex={0} aria-busy={streaming ? true : undefined} {...rest} />;
}
export const ChatFoot = part("at-chat__foot", "div", "ChatFoot");
export const ChatNote = part("at-chat__note", "p", "ChatNote");

export interface ChatLauncherProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** Accessible name ("Mở trợ lý AI"). */
  label: string;
  /** Id of the Drawer holding the Chat (variant="panel"); omit to handle the click yourself. */
  target?: string;
}
/** Floating button that opens the assistant panel. */
export function ChatLauncher({ label, target, className, children = "Trợ lý", type = "button", ...rest }: ChatLauncherProps) {
  if (target) {
    return (
      <DialogTrigger target={target} variant="filled" className={cx("at-chat__launcher", className)} aria-label={label} icon={<Icon name="robot" size={20} />} {...rest}>
        {children}
      </DialogTrigger>
    );
  }
  return (
    <button className={cx("at-btn", "at-btn--filled", "at-chat__launcher", className)} type={type} aria-label={label} {...rest}>
      <Icon name="robot" size={20} />
      <span className="at-btn__label">{children}</span>
    </button>
  );
}
