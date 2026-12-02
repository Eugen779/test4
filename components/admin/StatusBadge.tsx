import type { OrderStatus } from "@/lib/types";

// Culori și etichete unice pentru statusul comenzilor, folosite în toate paginile din admin.
export const ORDER_STATUS_META: Record<OrderStatus, { label: string; badge: string; dot: string; stripe: string }> = {
  noua: { label: "Nouă", badge: "bg-coral/10 text-coral", dot: "bg-coral", stripe: "border-l-coral" },
  confirmata: { label: "Confirmată", badge: "bg-blue-50 text-blue-700", dot: "bg-blue-500", stripe: "border-l-blue-400" },
  in_livrare: { label: "În livrare", badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500", stripe: "border-l-amber-400" },
  livrata: { label: "Livrată", badge: "bg-seafoam/15 text-seafoam", dot: "bg-seafoam", stripe: "border-l-seafoam" },
  anulata: { label: "Anulată", badge: "bg-navy/10 text-navy/50", dot: "bg-navy/30", stripe: "border-l-navy/20" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const m = ORDER_STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${m.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

export function ActiveBadge({ active, on = "Activ", off = "Ascuns" }: { active: boolean; on?: string; off?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
        active ? "bg-seafoam/15 text-seafoam" : "bg-navy/10 text-navy/50"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-seafoam" : "bg-navy/30"}`} />
      {active ? on : off}
    </span>
  );
}
