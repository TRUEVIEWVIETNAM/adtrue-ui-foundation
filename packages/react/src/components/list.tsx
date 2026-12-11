import { part } from "../utils/part";

/** Rows with a title, meta and actions. Interactive lists use role="listbox" + role="option" items. */
export const List = part("at-list", "ul", "List");
export const ListItem = part("at-list__item", "li", "ListItem");
export const ListBody = part("at-list__body", "div", "ListBody");
/** The row body as a link: the whole row opens a page (keep ListActions beside it, not inside). */
export const ListBodyLink = part("at-list__body", "a", "ListBodyLink");
export const ListTitle = part("at-list__title", "span", "ListTitle");
export const ListMeta = part("at-list__meta", "span", "ListMeta");
export const ListActions = part("at-list__actions", "div", "ListActions");
export const ListLink = part("at-list__link", "a", "ListLink");
