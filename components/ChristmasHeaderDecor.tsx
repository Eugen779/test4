// Ghirlanda de brad cu luminițe + globurile atârnate, puse în header.
// Nu are logică (doar markup), deci merge atât din componente server, cât și client.
// Se vede doar când tema "christmas" e activă (clasa .xmas-only, vezi globals.css).
const BAUBLES = [
  { left: 16, len: 18, size: 22, img: "red", delay: "-0.6s" },
  { left: 29, len: 32, size: 28, img: "gold", delay: "-1.8s" },
  { left: 71, len: 26, size: 26, img: "green", delay: "-1.1s" },
  { left: 84, len: 16, size: 22, img: "blue", delay: "-2.4s" },
] as const;

export default function ChristmasHeaderDecor() {
  return (
    <div className="xmas-only" aria-hidden="true">
      <div className="xmas-baubles">
        {BAUBLES.map((b) => (
          <div
            key={b.img}
            className="xmas-bauble"
            style={
              {
                left: `${b.left}%`,
                "--len": `${b.len}px`,
                "--size": `${b.size}px`,
                "--delay": b.delay,
              } as React.CSSProperties
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/xmas/bauble-${b.img}.svg`} alt="" width={b.size} height={Math.round(b.size * 1.3)} />
          </div>
        ))}
      </div>
      <div className="xmas-garland">
        <span className="xmas-garland-base" />
        <span className="xmas-garland-lights-a" />
        <span className="xmas-garland-lights-b" />
      </div>
    </div>
  );
}
