import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

/** Sign-in page: navy brand panel on the left, the form centred on the right (a top strip on phones). */
export const AuthLayout = part("at-auth", "div", "AuthLayout");
/** Navy brand panel (logo + pitch). */
export const AuthBrand = part("at-auth__brand", "div", "AuthBrand");
export const AuthBrandLogo = part("at-auth__brand-logo", "img", "AuthBrandLogo");
/** One-line product pitch; shown from 768px up. */
export const AuthPitch = part("at-auth__pitch", "p", "AuthPitch");
/** Form column. Make it the page's <main> (as="main") when the layout is the whole page. */
export const AuthMain = part("at-auth__main", "div", "AuthMain");
export const AuthCard = part("at-auth__card", "div", "AuthCard");
/** The page's h1. */
export const AuthTitle = part("at-auth__title", "h1", "AuthTitle");
export const AuthForm = part("at-auth__form", "form", "AuthForm");
export const AuthFoot = part("at-auth__foot", "p", "AuthFoot");
/** Product label above the headline; shown from 768px up. */
export const AuthEyebrow = part("at-auth__eyebrow", "p", "AuthEyebrow");
/** Two-or-three-line greeting on the brand panel; an <em> inside is the lavender accent. A paragraph: the card title stays the h1. */
export const AuthHeadline = part("at-auth__headline", "p", "AuthHeadline");
/** Bottom of the brand panel: one or more AuthTile; shown from 768px up. */
export const AuthShowcase = part("at-auth__showcase", "div", "AuthShowcase");
/** Short description under the card title. */
export const AuthDesc = part("at-auth__desc", "p", "AuthDesc");
/** One row with both ends spread (remember me / forgotten password). */
export const AuthRow = part("at-auth__row", "div", "AuthRow");
/** Muted note at the bottom of the card, above a thin line. */
export const AuthNote = part("at-auth__note", "div", "AuthNote");
/** Copyright and policy links under the card. */
export const AuthLegal = part("at-auth__legal", "p", "AuthLegal");

export interface AuthTileProps extends HTMLAttributes<HTMLDivElement> {
  /** Navy tile with light text instead of the white surface. */
  subtle?: boolean;
}
/** A small box on the brand panel (figures, a short list). */
export function AuthTile({ subtle, className, ...rest }: AuthTileProps) {
  return <div className={cx("at-auth__tile", subtle && "at-auth__tile--subtle", className)} {...rest} />;
}
