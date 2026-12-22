/** Vietnamese page text? `lang` is case-insensitive in HTML; server locales write vi_VN. Other codes that start with "vi" (vic) are not Vietnamese. */
export const isVi = (lang: string): boolean => /^vi([-_]|$)/i.test(lang);

/** The language around an element: the nearest [lang]; none, or an empty one, reads as Vietnamese. */
export const langOf = (el: Element): string => el.closest("[lang]")?.getAttribute("lang") || "vi";
