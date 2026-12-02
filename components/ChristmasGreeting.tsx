// Mesaj de sărbători cu două crenguțe de brad (cu bile, bace și conuri), pe homepage.
// Apare doar cu tema "christmas". Textul îl poți schimba aici.
export default function ChristmasGreeting() {
  return (
    <div className="xmas-greeting items-center justify-between gap-1 px-3 pt-2 pb-1" aria-hidden="false">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/xmas/fir-sprig.svg" alt="" width={92} height={43} className="shrink-0" />
      <div className="text-center min-w-0">
        <p className="xmas-greeting-text text-3xl">Sărbători fericite!</p>
        <p className="text-xs font-semibold text-navy/60 -mt-0.5">Îți dorim un Crăciun plin de bucurii</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/xmas/fir-sprig.svg" alt="" width={92} height={43} className="shrink-0 -scale-x-100" />
    </div>
  );
}
