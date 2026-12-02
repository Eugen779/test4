"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronUp, ChevronDown, Search, X } from "lucide-react";
import { createClient } from "@/lib/supabase-client";
import { ActiveBadge } from "@/components/admin/StatusBadge";
import type { Product } from "@/lib/types";

type Filter = "toate" | "active" | "ascunse" | "stoc";

const LOW_STOCK = 3;

export default function ReorderableProductList({ products }: { products: Product[] }) {
  const [items, setItems] = useState(products);
  const [moving, setMoving] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("toate");
  const router = useRouter();

  async function move(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const next = [...items];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setItems(next);
    setMoving(next[index].id);

    const supabase = createClient();
    await Promise.all([
      supabase.from("products").update({ display_order: index }).eq("id", next[index].id),
      supabase.from("products").update({ display_order: targetIndex }).eq("id", next[targetIndex].id),
    ]);

    setMoving(null);
    router.refresh();
  }

  const counts = {
    toate: items.length,
    active: items.filter((p) => p.is_active).length,
    ascunse: items.filter((p) => !p.is_active).length,
    stoc: items.filter((p) => p.stock <= LOW_STOCK).length,
  };

  const q = query.trim().toLowerCase();
  const filtering = q !== "" || filter !== "toate";
  const visible = items
    .map((p, index) => ({ p, index }))
    .filter(({ p }) => {
      if (filter === "active" && !p.is_active) return false;
      if (filter === "ascunse" && p.is_active) return false;
      if (filter === "stoc" && p.stock > LOW_STOCK) return false;
      return q === "" || p.name.toLowerCase().includes(q);
    });

  const chips: { key: Filter; label: string }[] = [
    { key: "toate", label: "Toate" },
    { key: "active", label: "Active" },
    { key: "ascunse", label: "Ascunse" },
    { key: "stoc", label: "Stoc redus" },
  ];

  return (
    <div>
      <div className="relative mb-3">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Caută produs după nume..."
          className="w-full !pl-10 !pr-10"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Șterge căutarea"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-coral"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="admin-scroll-x flex gap-2 mb-4 overflow-x-auto pb-1">
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={`whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full border transition-colors ${
              filter === c.key
                ? "bg-coral text-cream border-coral shadow-sm"
                : "bg-white text-navy border-kraftDark/60 hover:border-coral"
            }`}
          >
            {c.label} <span className={filter === c.key ? "text-cream/80" : "text-navy/40"}>{counts[c.key]}</span>
          </button>
        ))}
      </div>

      {filtering && items.length > 1 && (
        <p className="text-xs text-navy/50 mb-2">Săgețile de ordonare apar când nu e activ niciun filtru sau căutare.</p>
      )}

      <div className="bg-white rounded-2xl overflow-hidden divide-y divide-kraft/60 shadow-sm">
        {visible.map(({ p, index: i }) => (
          <div key={p.id} className="flex items-center gap-2 sm:gap-3 p-3 hover:bg-kraft/20 transition-colors">
            {!filtering && (
              <div className="flex flex-col shrink-0">
                <button
                  onClick={() => move(i, -1)}
                  disabled={i === 0 || moving !== null}
                  aria-label="Mută mai sus"
                  className="p-1 text-navy/40 hover:text-coral disabled:opacity-20"
                >
                  <ChevronUp size={18} />
                </button>
                <button
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1 || moving !== null}
                  aria-label="Mută mai jos"
                  className="p-1 text-navy/40 hover:text-coral disabled:opacity-20"
                >
                  <ChevronDown size={18} />
                </button>
              </div>
            )}

            <Link href={`/admin/produse/${p.id}`} className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-kraft overflow-hidden shrink-0">
                {p.images[0] && (
                  <Image src={p.images[0]} alt="" width={56} height={56} className="object-cover w-full h-full" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-navy truncate">{p.name}</p>
                <p className="text-sm text-navy/60">
                  {p.price.toFixed(2)} lei{p.unit === "kg" ? " / kg" : ""}
                </p>
                <p className="mt-0.5">
                  <span
                    className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${
                      p.stock <= 0
                        ? "bg-coral/10 text-coral"
                        : p.stock <= LOW_STOCK
                          ? "bg-amber-50 text-amber-700"
                          : "bg-navy/5 text-navy/55"
                    }`}
                  >
                    {p.stock <= 0 ? "Epuizat" : `Stoc ${p.stock}`}
                  </span>
                </p>
              </div>
              <ActiveBadge active={p.is_active} />
            </Link>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="p-8 text-center text-navy/50">
            {items.length === 0 ? "Niciun produs încă. Adaugă primul!" : "Niciun produs nu se potrivește."}
          </p>
        )}
      </div>
    </div>
  );
}
