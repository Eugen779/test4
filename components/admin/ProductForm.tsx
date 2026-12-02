"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-client";
import { Trash2, Star } from "lucide-react";
import ImageUploader from "./ImageUploader";
import type { Category, Product } from "@/lib/types";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function ProductForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: Product;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial?.price?.toString() ?? "");
  const [costPrice, setCostPrice] = useState(initial?.cost_price?.toString() ?? "");
  const [comparePrice, setComparePrice] = useState(initial?.compare_at_price?.toString() ?? "");
  const [stock, setStock] = useState(initial?.stock?.toString() ?? "0");
  const [unit, setUnit] = useState(initial?.unit ?? "buc");
  const [size, setSize] = useState(initial?.size ?? "");
  const [weightNote, setWeightNote] = useState(initial?.weight_note ?? "");
  const [weightOptions, setWeightOptions] = useState<string[]>(() => {
    const opts = initial?.weight_options ?? [];
    return [opts[0]?.toString() ?? "", opts[1]?.toString() ?? "", opts[2]?.toString() ?? ""];
  });
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? categories[0]?.id ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const payload = {
      name,
      slug: slugify(name),
      description,
      price: parseFloat(price || "0"),
      cost_price: costPrice ? parseFloat(costPrice) : null,
      compare_at_price: comparePrice ? parseFloat(comparePrice) : null,
      stock: parseInt(stock || "0", 10),
      unit,
      size: size || null,
      weight_note: weightNote || null,
      weight_options:
        unit === "kg"
          ? weightOptions
              .map((w) => parseInt(w, 10))
              .filter((w) => !isNaN(w) && w > 0)
          : null,
      category_id: categoryId || null,
      images,
      is_active: isActive,
      is_featured: isFeatured,
      updated_at: new Date().toISOString(),
    };

    const { error } = initial
      ? await supabase.from("products").update(payload).eq("id", initial.id)
      : await supabase.from("products").insert(payload);

    setSaving(false);
    if (error) {
      setError("Salvarea a eșuat: " + error.message);
      return;
    }
    router.push("/admin/produse");
    router.refresh();
  }

  async function handleDelete() {
    if (!initial || !confirm("Ștergi acest produs definitiv?")) return;
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", initial.id);
    router.push("/admin/produse");
    router.refresh();
  }

  const priceNum = parseFloat(price);
  const costNum = parseFloat(costPrice);
  const profit = !isNaN(priceNum) && !isNaN(costNum) ? priceNum - costNum : null;
  const margin = profit !== null && priceNum > 0 ? (profit / priceNum) * 100 : null;

  const label = "block text-sm font-semibold text-navy mb-1.5";
  const card = "bg-white rounded-2xl p-5 shadow-sm space-y-4";
  const cardTitle = "font-display font-bold text-lg text-navy";

  return (
    <div className="max-w-3xl space-y-5">
      <section className={card}>
        <h2 className={cardTitle}>Informații produs</h2>
        <div>
          <label className={label}>Nume produs</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full"
            placeholder="ex. Icre de Manciuria 100g"
          />
        </div>
        <div>
          <label className={label}>Descriere</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full" />
        </div>
        <div>
          <label className={label}>Categorie</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className={card}>
        <h2 className={cardTitle}>Imagini</h2>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((url, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-24 h-24 object-cover rounded-xl border border-kraft" />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 bg-navy/80 text-cream text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                    <Star size={9} /> Principală
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Șterge imaginea"
                  onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                  className="absolute -top-2 -right-2 w-7 h-7 bg-coral text-cream rounded-full text-base shadow-md hover:bg-coralDark"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <ImageUploader
          value={null}
          onChange={(url) => setImages([...images, url])}
          label={images.length > 0 ? "Adaugă încă o imagine" : "Adaugă imagine"}
        />
      </section>

      <section className={card}>
        <h2 className={cardTitle}>Preț și stoc</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Preț (lei)</label>
            <input type="number" step="0.01" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full" />
          </div>
          <div>
            <label className={label}>Preț tăiat (opțional)</label>
            <input type="number" step="0.01" inputMode="decimal" value={comparePrice} onChange={(e) => setComparePrice(e.target.value)} className="w-full" />
          </div>
        </div>

        <div>
          <label className={label}>Preț de achiziție (cost, doar pentru tine)</label>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
            placeholder="cât te costă pe tine produsul"
            className="w-full"
          />
          <p className="text-xs text-navy/50 mt-1.5">
            Folosit doar ca să calculăm profitul la fiecare comandă — nu se vede în magazin.
          </p>
          {profit !== null && (
            <p
              className={`mt-2 inline-block text-sm font-semibold px-3 py-1.5 rounded-xl ${
                profit >= 0 ? "bg-seafoam/15 text-seafoam" : "bg-coral/10 text-coral"
              }`}
            >
              Profit: {profit.toFixed(2)} lei{margin !== null ? ` (${margin.toFixed(0)}% din preț)` : ""}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Stoc</label>
            <input type="number" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full" />
          </div>
          <div>
            <label className={label}>Preț per</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full">
              <option value="buc">Bucată</option>
              <option value="kg">Kilogram</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Mărime pachet (opțional)</label>
            <select value={size} onChange={(e) => setSize(e.target.value)} className="w-full">
              <option value="">— Fără —</option>
              <option value="Pachet">Pachet</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
            </select>
          </div>
          <div>
            <label className={label}>Greutate aproximativă</label>
            <input value={weightNote} onChange={(e) => setWeightNote(e.target.value)} placeholder="ex. 250g" className="w-full" />
          </div>
        </div>

        {unit === "kg" && (
          <div className="rounded-xl bg-kraft/25 p-4">
            <label className={label}>Opțiuni de greutate (grame) — clientul alege una la cumpărare</label>
            <div className="grid grid-cols-3 gap-2">
              {weightOptions.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  inputMode="numeric"
                  value={val}
                  onChange={(e) => {
                    const next = [...weightOptions];
                    next[i] = e.target.value;
                    setWeightOptions(next);
                  }}
                  placeholder={["ex. 700", "ex. 1000", "ex. 2000"][i]}
                  className="w-full"
                />
              ))}
            </div>
            <p className="text-xs text-navy/50 mt-2">
              Prețul de mai sus e per kilogram — pentru fiecare greutate, prețul se calculează automat
              proporțional (ex. 700g = 70% din prețul per kg).
            </p>
          </div>
        )}
      </section>

      <section className={card}>
        <h2 className={cardTitle}>Vizibilitate</h2>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className="block text-sm font-semibold text-navy">Vizibil în magazin</span>
            <span className="block text-xs text-navy/50">Dacă e oprit, produsul nu apare clienților.</span>
          </span>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        </label>
        <div className="border-t border-kraft/60" />
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className="block text-sm font-semibold text-navy">Pus în evidență</span>
            <span className="block text-xs text-navy/50">Apare în secțiunea „Raft Avantajos”.</span>
          </span>
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
        </label>
      </section>

      {initial && (
        <section className="rounded-2xl border border-coral/30 bg-coral/5 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-navy">Șterge produsul</p>
            <p className="text-xs text-navy/50">Acțiunea nu poate fi anulată. Dacă vrei doar să-l ascunzi, oprește „Vizibil în magazin”.</p>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-coral border border-coral/40 hover:bg-coral hover:text-cream text-sm font-semibold px-3.5 py-2 rounded-xl shrink-0 transition-colors"
          >
            <Trash2 size={15} />
            Șterge
          </button>
        </section>
      )}

      {/* Bară de salvare mereu la îndemână, chiar și pe formulare lungi */}
      <div className="sticky bottom-0 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-cream/90 backdrop-blur border-t border-kraft/70 sm:border-0 sm:bg-transparent sm:backdrop-blur-none z-10">
        {error && <p className="text-coral text-sm mb-2">{error}</p>}
        <button
          onClick={handleSave}
          disabled={saving || !name || !price}
          className="w-full sm:w-auto bg-coral hover:bg-coralDark text-cream font-semibold px-8 py-3 rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 disabled:hover:shadow-md"
        >
          {saving ? "Se salvează..." : initial ? "Salvează modificările" : "Salvează produsul"}
        </button>
      </div>
    </div>
  );
}
