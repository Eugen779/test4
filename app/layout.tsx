import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { CartProvider } from "@/lib/cart-context";
import MetaPixel from "@/components/MetaPixel";
import ChristmasSnow from "@/components/ChristmasSnow";
import { getSiteTheme } from "@/lib/get-site-theme";
// Fonturile vin din pachete npm (Fontsource), nu de la Google în timpul build-ului —
// așa build-ul nu mai poate pica din cauza răspunsurilor Google Fonts.
// Numele de familie ("Baloo 2", "Inter", "Caveat") sunt cele din variabilele din globals.css.
import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-2/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/caveat/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ocean Produs — Calitate superioară direct din ocean",
  description: "Icre, fructe de mare și conserve premium, livrate la ușa ta.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ocean Produs",
  },
};

// Culoarea barei de sus a browserului pe mobil urmează tema activă
export async function generateViewport(): Promise<Viewport> {
  const theme = await getSiteTheme();
  return { themeColor: theme === "christmas" ? "#BE1E2D" : "#C8342E" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getSiteTheme();
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="ro" data-theme={theme}>
      <body className="font-body bg-cream text-navy">
        <MetaPixel />
        <CartProvider>{children}</CartProvider>
        {theme === "christmas" && <ChristmasSnow />}
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
