import type { Metadata, Viewport } from "next";
import { Baloo_2, Inter, Caveat } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { CartProvider } from "@/lib/cart-context";
import MetaPixel from "@/components/MetaPixel";
import ChristmasSnow from "@/components/ChristmasSnow";
import { getSiteTheme } from "@/lib/get-site-theme";
import "./globals.css";

const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-caveat",
});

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
      <body className={`${baloo.variable} ${inter.variable} ${caveat.variable} font-body bg-cream text-navy`}>
        <MetaPixel />
        <CartProvider>{children}</CartProvider>
        {theme === "christmas" && <ChristmasSnow />}
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
