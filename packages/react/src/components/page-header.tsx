import { part } from "../utils/part";

/** Page title (h1), short description and main actions. Compose with the parts below. */
export const PageHeader = part("at-page-header", "div", "PageHeader");
export const PageHeaderMain = part("at-page-header__main", "div", "PageHeaderMain");
export const PageHeaderTitle = part("at-page-header__title", "h1", "PageHeaderTitle");
export const PageHeaderDescription = part("at-page-header__description", "p", "PageHeaderDescription");
export const PageHeaderActions = part("at-page-header__actions", "div", "PageHeaderActions");
export const PageHeaderLink = part("at-page-header__link", "a", "PageHeaderLink");
