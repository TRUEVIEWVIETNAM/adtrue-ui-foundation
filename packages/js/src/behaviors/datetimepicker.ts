import { controllers, emit, type Behavior } from "../core";
import { Calendar, fromISO, strings, toISO } from "../calendar";
import { pickerPopover } from "../picker";
import { langOf, splitInput, type ValueCodec } from "./datepicker";

const pad = (n: number | string) => String(n).padStart(2, "0");
/** yyyy-mm-ddTHH:mm from parts, or null when the date or time does not exist. */
const make = (y: number, m: number, d: number, h: number, min: number) => {
  const date = fromISO(`${y}-${pad(m)}-${pad(d)}`);
  return date && h < 24 && min < 60 ? `${toISO(date)}T${pad(h)}:${pad(min)}` : null;
};

export const dateTimeCodec: ValueCodec<string> = {
  native: "datetime-local",
  placeholder: (lang) => (lang.startsWith("vi") ? "dd/mm/yyyy hh:mm" : "yyyy-mm-dd hh:mm"),
  fromISO: (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s);
    return m ? make(+m[1], +m[2], +m[3], +m[4], +m[5]) : null;
  },
  toISO: (v) => v,
  format: (v, lang) => {
    if (!v) return "";
    const [date, time] = v.split("T");
    const [y, m, d] = date.split("-");
    return lang.startsWith("vi") ? `${d}/${m}/${y} ${time}` : `${date} ${time}`;
  },
  parse: (text, lang) => {
    const t = text.trim();
    const vi = /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/.exec(t);
    if (lang.startsWith("vi") && vi) return make(+vi[3], +vi[2], +vi[1], +vi[4], +vi[5]);
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})$/.exec(t);
    return iso ? make(+iso[1], +iso[2], +iso[3], +iso[4], +iso[5]) : null;
  },
};

/** Date-time picker: dd/mm/yyyy hh:mm text with a calendar + time popover; submits yyyy-mm-ddTHH:mm. */
export const datetimepicker: Behavior = {
  name: "datetimepicker",
  selector: "[data-at-datetimepicker]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-datetimepicker__input");
    if (!input) return;
    const lang = langOf(el);
    const vi = lang.startsWith("vi");
    const s = strings(lang);
    const changed = (v: string | null) => emit(el, "at:change", { value: v ?? "" });
    const value = splitInput(input, lang, dateTimeCodec, changed);
    const time = document.createElement("input");
    time.type = "time";
    time.className = "at-input at-input--sm at-datetimepicker__time";
    time.setAttribute("aria-label", vi ? "Giờ" : "Time");
    const done = document.createElement("button");
    done.type = "button";
    done.className = "at-btn at-btn--filled at-btn--sm at-datetimepicker__done";
    done.textContent = vi ? "Xong" : "Done";
    const footer = document.createElement("div");
    footer.className = "at-datetimepicker__footer";
    footer.append(time, done);
    const day = () => fromISO(value.get()?.split("T")[0]);
    const commit = (date: Date | null) => {
      if (!date) return;
      const [h, m] = (time.value || "00:00").split(":");
      const v = `${toISO(date)}T${h}:${m}`;
      value.set(v);
      changed(v);
    };
    const start = () => day() ?? new Date(new Date().setHours(0, 0, 0, 0));
    const cal = new Calendar(lang, { month: start(), focus: start() }, (d) => {
      commit(d);
      cal.state = { ...cal.state, focus: d, selected: d };
      cal.render();
      time.focus();
    }, undefined, () => popover.close(true));
    const popover = pickerPopover(el, input, "at-datetimepicker", { pick: vi ? "Chọn ngày giờ" : "Pick date and time", dialog: s.calendar }, "calendar-time", (moveFocus) => {
      const f = start();
      cal.state = { month: new Date(f.getFullYear(), f.getMonth(), 1), focus: f, selected: day() };
      cal.render();
      time.value = value.get()?.split("T")[1] ?? "";
      if (moveFocus) cal.focusDay();
    });
    popover.pop.append(cal.el, footer);
    const onTime = () => commit(day());
    const onDone = () => popover.close(true);
    time.addEventListener("change", onTime);
    done.addEventListener("click", onDone);
    controllers.set(el, { setValue: (v) => value.set(dateTimeCodec.fromISO(String(v ?? ""))) });
    return () => {
      controllers.delete(el);
      time.removeEventListener("change", onTime);
      done.removeEventListener("click", onDone);
      popover.destroy();
      value.restore();
    };
  },
};
