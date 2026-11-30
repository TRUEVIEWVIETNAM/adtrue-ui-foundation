"use client";
import type { FormHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { scriptJson } from "../utils/script-json";
import { useBehavior } from "../utils/use-behavior";

export interface ComposerCommand {
  label: string;
  value: string;
  hint?: string;
}
export interface ComposerProps extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Id of the textarea. */
  id: string;
  /** Accessible name of the textarea (visually hidden). */
  label: string;
  name?: string;
  placeholder?: string;
  hint?: ReactNode;
  /** The assistant is answering: Send becomes Stop and Enter does not send. */
  running?: boolean;
  /**
   * Trimmed text; the box is cleared after it fires. Without it the form posts natively
   * (`method`/`action`) and keeps the text.
   */
  onSubmit?: (value: string) => void;
  onStop?: () => void;
  /** "/" command menu. */
  commands?: ComposerCommand[];
  /** AttachmentList shown above the textarea. */
  attachments?: ReactNode;
  /** Opens your file picker; the attach button is rendered only when given. */
  onAttach?: () => void;
  attachLabel?: string;
  sendLabel?: ReactNode;
  stopLabel?: ReactNode;
  defaultValue?: string;
  textareaProps?: TextareaHTMLAttributes<HTMLTextAreaElement>;
}
/** Where the user writes to the assistant: Enter sends, Shift+Enter new line (never during IME), "/" commands. */
export function Composer({
  id,
  label,
  name = "message",
  placeholder = "Hỏi trợ lý… (gõ / để xem lệnh)",
  hint = "Enter để gửi, Shift+Enter để xuống dòng.",
  running,
  onSubmit,
  onStop,
  commands = [],
  attachments,
  onAttach,
  attachLabel = "Đính kèm file",
  sendLabel = "Gửi",
  stopLabel = "Dừng",
  defaultValue,
  textareaProps,
  className,
  method = "post",
  action = "#",
  ...rest
}: ComposerProps) {
  const ref = useBehavior<HTMLFormElement>({ onSubmit, onStop });
  return (
    <form ref={ref} className={cx("at-composer", className)} method={method} action={action} data-at-composer="" data-state={running ? "running" : undefined} {...rest}>
      <label className="at-sr-only" htmlFor={id}>{label}</label>
      {attachments}
      <textarea className="at-composer__input" id={id} name={name} rows={1} placeholder={placeholder} aria-describedby={`${id}-h`} defaultValue={defaultValue} {...textareaProps} />
      <div className="at-composer__bar">
        {onAttach && (
          <button className="at-icon-btn at-composer__attach" type="button" aria-label={attachLabel} onClick={onAttach}>
            <Icon name="attach_file" size={20} />
          </button>
        )}
        <p className="at-composer__hint" id={`${id}-h`}>{hint}</p>
        <button className="at-btn at-btn--primary at-btn--sm at-composer__send" type="submit">
          <Icon name="send" size={16} />
          <span className="at-btn__label">{sendLabel}</span>
        </button>
        <button className="at-btn at-btn--secondary at-btn--sm at-composer__stop" type="button">
          <Icon name="stop" size={16} />
          <span className="at-btn__label">{stopLabel}</span>
        </button>
      </div>
      <script type="application/json" data-at-composer-commands="" data-at-js-only="" dangerouslySetInnerHTML={{ __html: scriptJson(commands) }} />
    </form>
  );
}
