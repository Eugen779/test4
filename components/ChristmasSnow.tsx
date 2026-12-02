"use client";

import { usePathname } from "next/navigation";

// Parametrii fulgilor sunt calculați cu o formulă fixă (nu Math.random),
// ca serverul și browserul să genereze exact aceleași valori (fără erori de hidratare).
const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  x: `${(i * 37 + 11) % 100}%`,
  s: `${3 + ((i * 7) % 5)}px`,
  d: `${10 + ((i * 5) % 9)}s`,
  delay: `-${((i * 3.7) % 14).toFixed(1)}s`,
  drift: `${12 + ((i * 13) % 28)}px`,
  o: (0.6 + ((i * 11) % 4) / 10).toFixed(2),
}));

// Zăpadă peste magazin. Nu apare în panoul de admin și nici în pagina curierilor.
export default function ChristmasSnow() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/curier")) return null;

  return (
    <div className="xmas-snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="xmas-flake"
          style={
            {
              "--x": f.x,
              "--s": f.s,
              "--d": f.d,
              "--delay": f.delay,
              "--drift": f.drift,
              "--o": f.o,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
