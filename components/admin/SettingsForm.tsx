"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-client";
import type { Settings } from "@/lib/types";
import { THEMES, normalizeTheme, type SiteTheme } from "@/lib/themes";

export default function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initial.min_order_enabled);
  const [amount, setAmount] = useState(initial.min_order_amount?.toString() ?? "250");
  const [courierPin, setCourierPin] = useState(initial.courier_pin ?? "0000");
  const [theme, setTheme] = useState<SiteTheme>(normalizeTheme(initial.theme));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    const supabase = createClient();
    const { error } = await supabase
      .from("settings")
      .update({
        min_order_enabled: enabled,
        min_order_amount: parseFloat(amount || "0"),
        courier_pin: courierPin,
        theme,
      })
      .eq("id", 1);

    if (error) {
      setSaving(false);
      setError(
        error.message.toLowerCase().includes("theme")
          ? "Salvarea a eșuat: lipsește coloana „theme”. Rulează mai întâi fișierul supabase/migration-theme.sql în Supabase (SQL Editor)."
          : "Salvarea a eșuat: " + error.message
      );
      return;
    }

    // Spune site-ului să afișeze imediat noua temă (altfel ar aștepta expirarea cache-ului)
    try {
      await fetch("/api/revalidate-theme", { method: "POST" });
    } catch {
      // nu e grav: tema apare oricum în maximum un minut
    }

    setSaving(false);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div className="max-w-xl bg-white rounded-2xl p-5 space-y-4 shadow-sm">
        <div>
          <h2 className="font-display font-bold text-lg text-navy mb-1">Stilul site-ului</h2>
          <p className="text-sm text-navy/60">
            Alege cum arată magazinul pentru clienți. Se aplică pe tot site-ul imediat după ce apeși „Salvează”.
            Panoul de admin și pagina curierilor rămân mereu în stilul clasic.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Stilul site-ului">
          {THEMES.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(t.id)}
                className={`text-left rounded-xl border-2 p-3 transition-shadow ${
                  active ? "border-coral shadow-md bg-coral/5" : "border-kraftDark/50 hover:border-kraftDark"
                }`}
              >
                <ThemePreview id={t.id} />
                <div className="flex items-center justify-between mt-3">
                  <span className="font-display font-bold text-navy">{t.label}</span>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      active ? "border-coral bg-coral" : "border-kraftDark"
                    }`}
                  >
                    {active && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                </div>
                <p className="text-xs text-navy/60 mt-1">{t.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-md bg-white rounded-2xl p-5 space-y-5 shadow-sm">
        <div>
          <h2 className="font-display font-bold text-lg text-navy mb-1">Comandă minimă</h2>
          <p className="text-sm text-navy/60">
            Cere clienților o valoare minimă a coșului înainte să poată finaliza comanda.
          </p>
        </div>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold text-navy">Activă</span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled(!enabled)}
            className={`relative w-12 h-7 rounded-full transition-colors ${enabled ? "bg-coral" : "bg-kraftDark"}`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                enabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </label>

        <div>
          <label className="block text-sm font-semibold text-navy mb-1">Sumă minimă (lei)</label>
          <input
            type="number"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={!enabled}
            className="w-full border border-kraftDark rounded-lg px-3 py-2 focus:border-coral focus:ring-2 focus:ring-coral/20 outline-none disabled:opacity-50 disabled:bg-kraft/20"
          />
        </div>
      </div>

      <div className="max-w-md bg-white rounded-2xl p-5 space-y-3 shadow-sm">
        <div>
          <h2 className="font-display font-bold text-lg text-navy mb-1">Cod curieri</h2>
          <p className="text-sm text-navy/60">
            Curierii introduc acest cod o singură dată, pe telefonul lor, ca să intre în pagina de preluare comenzi
            (<span className="font-mono">/curier</span>).
          </p>
        </div>
        <input
          type="text"
          value={courierPin}
          onChange={(e) => setCourierPin(e.target.value)}
          className="w-full border border-kraftDark rounded-lg px-3 py-2 focus:border-coral focus:ring-2 focus:ring-coral/20 outline-none"
        />
      </div>

      {error && <p className="text-coral text-sm">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-coral hover:bg-coralDark text-cream font-semibold px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md disabled:opacity-50"
      >
        {saving ? "Se salvează..." : saved ? "Salvat! ✓" : "Salvează"}
      </button>
    </div>
  );
}

// Mini-previzualizare a temei (culori fixe, ca să arate corect indiferent de tema curentă)
function ThemePreview({ id }: { id: SiteTheme }) {
  const xmas = id === "christmas";
  const c = xmas
    ? { bg: "#FAF7F0", bar: "#12362A", accent: "#BE1E2D", card: "#EFE4C4", line: "#C9A24B" }
    : { bg: "#FBF6EC", bar: "#16233D", accent: "#C8342E", card: "#E4D5B7", line: "#C9B48C" };

  return (
    <div
      className="relative h-28 rounded-lg overflow-hidden border"
      style={{ background: c.bg, borderColor: c.line }}
      aria-hidden="true"
    >
      {/* header */}
      <div className="h-7 relative" style={{ borderBottom: `1px solid ${c.line}`, background: c.bg }}>
        {xmas && (
          <>
            <div
              className="absolute top-0 left-0 right-0 h-2.5"
              style={{
                background: "repeating-linear-gradient(90deg,#1f7d47 0 6px,#12362A 6px 10px)",
                borderRadius: "0 0 8px 8px",
              }}
            />
            {[12, 30, 70, 88].map((l, i) => (
              <span
                key={l}
                className="absolute rounded-full"
                style={{
                  left: `${l}%`,
                  top: i % 2 ? 9 : 11,
                  width: 9,
                  height: 9,
                  background: ["#BE1E2D", "#E0A526", "#1F8A4F", "#2F67B8"][i],
                  boxShadow: "inset -1px -1px 2px rgba(0,0,0,.25)",
                }}
              />
            ))}
          </>
        )}
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full border-2"
          style={{ top: 12, width: 20, height: 20, background: "#E2260F", borderColor: "#F2EDE4" }}
        />
      </div>
      {/* conținut */}
      <div className="px-3 pt-5 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex-1">
            <div className="h-9 rounded-md" style={{ background: c.card }} />
            <div className="h-1.5 w-2/3 rounded mt-1.5" style={{ background: c.bar, opacity: 0.7 }} />
            <div className="h-1.5 w-1/3 rounded mt-1" style={{ background: c.accent }} />
          </div>
        ))}
      </div>
      {xmas &&
        [8, 22, 41, 57, 73, 90].map((l, i) => (
          <span
            key={l}
            className="absolute rounded-full bg-white"
            style={{
              left: `${l}%`,
              top: 22 + ((i * 17) % 70),
              width: 4,
              height: 4,
              boxShadow: "0 0 0 1px rgba(150,185,220,.6)",
            }}
          />
        ))}
    </div>
  );
}
