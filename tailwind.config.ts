import type { Config } from "tailwindcss";

// Token-uri de design — derivate din identitatea "Ocean Produs":
// hârtie kraft, funie, plasă de pescuit, accent coral pe navy adânc.
const color = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Culorile sunt variabile CSS (vezi app/globals.css), ca să poată fi
      // schimbate de tema aleasă din admin. Opacitățile (bg-coral/20) merg în continuare.
      colors: {
        kraft: color("kraft"),          // hârtie kraft / nisip — fundal secțiuni
        kraftDark: color("kraft-dark"), // umbră kraft
        navy: color("navy"),            // navy adânc — text, header
        coral: color("coral"),          // accent roșu-coral — CTA, reduceri
        coralDark: color("coral-dark"),
        cream: color("cream"),          // fundal pagină
        rope: color("rope"),            // maro funie — dividere, iconițe
        seafoam: color("seafoam"),      // verde-albăstrui discret — stări succes
      },
      fontFamily: {
        display: ["var(--font-baloo)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        script: ["var(--font-caveat)", "cursive"],
      },
      borderRadius: {
        badge: "9999px",
      },
      backgroundImage: {
        "kraft-texture": "url('/images/kraft-texture.jpg')",
      },
    },
  },
  plugins: [],
} satisfies Config;
