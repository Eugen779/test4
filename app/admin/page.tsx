import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Sparkles,
  Wallet,
  Plus,
  Image as ImageIcon,
  Truck,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";
import type { OrderStatus } from "@/lib/types";

export const revalidate = 0;

const TZ = "Europe/Bucharest";

function greeting() {
  const hour = parseInt(
    new Date().toLocaleString("ro-RO", { hour: "numeric", hour12: false, timeZone: TZ }),
    10
  );
  if (hour < 5) return "Noapte bună";
  if (hour < 12) return "Bună dimineața";
  if (hour < 18) return "Bună ziua";
  return "Bună seara";
}

const dayKey = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("ro-RO", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

type RecentOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  total: number;
  status: OrderStatus;
  created_at: string;
};

export default async function AdminHomePage() {
  const supabase = await createClient();
  const [{ count: products }, { count: orders }, { count: newOrders }, { data: recent }, { data: lowStock }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "noua"),
      supabase
        .from("orders")
        .select("id, order_number, customer_name, total, status, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("products")
        .select("id, name, stock")
        .eq("is_active", true)
        .lte("stock", 3)
        .order("stock")
        .limit(6),
    ]);

  const recentOrders = (recent as RecentOrder[]) ?? [];
  const today = dayKey(new Date());
  const todayOrders = recentOrders.filter((o) => dayKey(o.created_at) === today);
  const todayRevenue = todayOrders.filter((o) => o.status !== "anulata").reduce((s, o) => s + o.total, 0);

  const stats = [
    {
      label: "Comenzi noi",
      value: newOrders ?? 0,
      hint: "de preluat",
      icon: Sparkles,
      href: "/admin/comenzi?filter=noua",
      highlight: (newOrders ?? 0) > 0,
    },
    {
      label: "Comenzi azi",
      value: todayOrders.length,
      hint: `${todayRevenue.toFixed(0)} lei încasări`,
      icon: Wallet,
      href: "/admin/comenzi?filter=azi",
    },
    { label: "Comenzi totale", value: orders ?? 0, hint: "din început", icon: ShoppingCart, href: "/admin/comenzi" },
    { label: "Produse", value: products ?? 0, hint: "în catalog", icon: Package, href: "/admin/produse" },
  ];

  const shortcuts = [
    { href: "/admin/produse/nou", label: "Produs nou", icon: Plus },
    { href: "/admin/bannere", label: "Bannere", icon: ImageIcon },
    { href: "/admin/livrare", label: "Livrare", icon: Truck },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy">{greeting()}!</h1>
        <p className="text-sm text-navy/60 mt-1">
          {(newOrders ?? 0) > 0
            ? `Ai ${newOrders} ${newOrders === 1 ? "comandă nouă" : "comenzi noi"} de preluat.`
            : "Nicio comandă nouă acum. Totul e la zi."}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`group rounded-2xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all border ${
              s.highlight ? "bg-coral text-cream border-coral" : "bg-white text-navy border-kraft/75"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
                s.highlight ? "bg-cream/20" : "bg-coral/10 text-coral"
              }`}
            >
              <s.icon size={18} strokeWidth={2.2} />
            </div>
            <p className="font-display font-bold text-3xl leading-none">{s.value}</p>
            <p className={`text-sm font-semibold mt-1.5 ${s.highlight ? "text-cream" : "text-navy"}`}>{s.label}</p>
            <p className={`text-xs ${s.highlight ? "text-cream/80" : "text-navy/50"}`}>{s.hint}</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="inline-flex items-center gap-2 bg-white border border-kraftDark/60 hover:border-coral hover:text-coral text-navy font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            <s.icon size={16} />
            {s.label}
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <section className="lg:col-span-3 bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-kraft/70">
            <h2 className="font-display font-bold text-lg text-navy">Ultimele comenzi</h2>
            <Link href="/admin/comenzi" className="text-sm font-semibold text-coral">
              Vezi toate
            </Link>
          </div>
          <div className="divide-y divide-kraft/60">
            {recentOrders.slice(0, 6).map((o) => (
              <Link
                key={o.id}
                href={`/admin/comenzi/${o.id}`}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-kraft/20 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-navy truncate">
                    #{o.order_number} · {o.customer_name}
                  </p>
                  <p className="text-xs text-navy/50">
                    {new Date(o.created_at).toLocaleString("ro-RO", {
                      timeZone: TZ,
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <OrderStatusBadge status={o.status} />
                <p className="font-display font-bold text-coral w-20 text-right">{o.total.toFixed(0)} lei</p>
                <ChevronRight size={16} className="text-navy/30 hidden sm:block" />
              </Link>
            ))}
            {recentOrders.length === 0 && <p className="p-8 text-center text-navy/50">Nicio comandă încă.</p>}
          </div>
        </section>

        <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm overflow-hidden self-start">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-kraft/70">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="font-display font-bold text-lg text-navy">Stoc redus</h2>
          </div>
          <div className="divide-y divide-kraft/60">
            {((lowStock as { id: string; name: string; stock: number }[]) ?? []).map((p) => (
              <Link
                key={p.id}
                href={`/admin/produse/${p.id}`}
                className="flex items-center gap-3 px-5 py-3 hover:bg-kraft/20 transition-colors"
              >
                <p className="flex-1 min-w-0 text-sm font-semibold text-navy truncate">{p.name}</p>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    p.stock <= 0 ? "bg-coral/10 text-coral" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {p.stock <= 0 ? "Epuizat" : `${p.stock} rămase`}
                </span>
              </Link>
            ))}
            {(!lowStock || lowStock.length === 0) && (
              <p className="p-6 text-center text-sm text-navy/50">Toate produsele active au stoc suficient.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
