import Link from "next/link";
import { MapPin, Phone, CalendarClock } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { OrderStatusBadge, ORDER_STATUS_META } from "@/components/admin/StatusBadge";
import type { Order, OrderStatus } from "@/lib/types";

export const revalidate = 0;

const TZ = "Europe/Bucharest";
const dayKey = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("ro-RO", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

const STATUSES: OrderStatus[] = ["noua", "confirmata", "in_livrare", "livrata", "anulata"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  const active = filter === "azi" || STATUSES.includes(filter as OrderStatus) ? (filter as string) : "toate";

  const supabase = await createClient();
  const { data: orders } = await supabase.from("orders").select("*").order("created_at", { ascending: false });

  const allOrders = (orders as Order[]) ?? [];
  const today = dayKey(new Date());
  const todayCount = allOrders.filter((o) => dayKey(o.created_at) === today).length;

  const visible =
    active === "toate"
      ? allOrders
      : active === "azi"
        ? allOrders.filter((o) => dayKey(o.created_at) === today)
        : allOrders.filter((o) => o.status === active);

  const chips: { key: string; label: string; count: number }[] = [
    { key: "toate", label: "Toate", count: allOrders.length },
    { key: "azi", label: "Azi", count: todayCount },
    ...STATUSES.map((s) => ({
      key: s,
      label: ORDER_STATUS_META[s].label,
      count: allOrders.filter((o) => o.status === s).length,
    })),
  ];

  return (
    <div>
      <AdminPageHeader title="Comenzi" description="Preia comenzile noi și schimbă statusul direct din listă." />

      <div className="admin-scroll-x flex gap-2 mb-5 overflow-x-auto pb-1 -mx-1 px-1">
        {chips.map((c) => (
          <Link
            key={c.key}
            href={c.key === "toate" ? "/admin/comenzi" : `/admin/comenzi?filter=${c.key}`}
            className={`whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full border transition-colors ${
              active === c.key
                ? "bg-coral text-cream border-coral shadow-sm"
                : "bg-white text-navy border-kraftDark/60 hover:border-coral"
            }`}
          >
            {c.label} <span className={active === c.key ? "text-cream/80" : "text-navy/40"}>{c.count}</span>
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((o) => (
          <div
            key={o.id}
            className={`bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border border-kraft/75 border-l-4 ${
              ORDER_STATUS_META[o.status].stripe
            } ${o.status === "anulata" ? "opacity-70" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-display font-bold text-navy text-lg">#{o.order_number}</p>
                  <OrderStatusBadge status={o.status} />
                </div>
                <p className="text-xs text-navy/50 mt-0.5">
                  {new Date(o.created_at).toLocaleString("ro-RO", {
                    timeZone: TZ,
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <p className="font-display font-bold text-xl text-coral shrink-0">{o.total.toFixed(2)} lei</p>
            </div>

            <div className="mt-3 space-y-1 text-sm text-navy/75">
              <p className="font-semibold text-navy">{o.customer_name}</p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-navy/40 shrink-0" />
                <a href={`tel:${o.customer_phone}`} className="hover:text-coral">
                  {o.customer_phone}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <MapPin size={14} className="text-navy/40 shrink-0 mt-0.5" />
                {o.customer_address}
              </p>
              {o.delivery_slot && (
                <p className="flex items-center gap-2">
                  <CalendarClock size={14} className="text-navy/40 shrink-0" />
                  {o.delivery_slot}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-kraft/60 flex items-center justify-between gap-3">
              <OrderStatusSelect orderId={o.id} status={o.status} />
              <Link href={`/admin/comenzi/${o.id}`} className="text-coral text-sm font-semibold hover:underline">
                Detalii →
              </Link>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="p-10 text-center text-navy/50 bg-white rounded-2xl shadow-sm">
            Nicio comandă {active === "toate" ? "încă" : "în această categorie"}.
          </p>
        )}
      </div>
    </div>
  );
}
