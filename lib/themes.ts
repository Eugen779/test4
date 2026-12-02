// Temele disponibile pentru site. Poți adăuga una nouă aici, apoi în
// `app/globals.css` (blocul `:root[data-theme="..."]`) și în admin apare automat.
export type SiteTheme = "default" | "christmas";

export const THEMES: { id: SiteTheme; label: string; description: string }[] = [
  {
    id: "default",
    label: "Clasic Ocean",
    description: "Aspectul obișnuit al magazinului: kraft, navy și coral.",
  },
  {
    id: "christmas",
    label: "Crăciun",
    description: "Ghirlandă cu luminițe, globuri, crenguțe de brad, zăpadă și căciula lui Moș Crăciun pe logo.",
  },
];

export function normalizeTheme(value: unknown): SiteTheme {
  return THEMES.some((t) => t.id === value) ? (value as SiteTheme) : "default";
}

export const THEME_CACHE_TAG = "site-theme";
