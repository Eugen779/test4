import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { normalizeTheme, THEME_CACHE_TAG, type SiteTheme } from "@/lib/themes";

// Citește tema activă din `settings`. Folosește un client fără cookie-uri și cache,
// ca să nu transforme paginile magazinului în pagini dinamice (ISR rămâne activ).
// Când salvezi din admin, cache-ul se șterge imediat (vezi /api/revalidate-theme).
export const getSiteTheme = unstable_cache(
  async (): Promise<SiteTheme> => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
      );
      const { data, error } = await supabase.from("settings").select("theme").eq("id", 1).maybeSingle();
      if (error) return "default"; // ex: migrarea nu a fost rulată încă
      return normalizeTheme(data?.theme);
    } catch {
      return "default";
    }
  },
  ["site-theme"],
  { revalidate: 60, tags: [THEME_CACHE_TAG] }
);
