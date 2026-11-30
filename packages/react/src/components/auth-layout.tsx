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
