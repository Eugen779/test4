import { Phone, Mail, MapPin, CalendarClock, Truck, StickyNote } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { createClient } from "@/lib/supabase-server";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";
import LocationBroadcaster from "@/components/admin/LocationBroadcaster";
import type { Order, OrderItem } from "@/lib/types";

export const revalidate = 0;

const DELIVERY_FEE = 40;

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).single(),
    supabase.from("order_items").select("*").eq("order_id", id),
  ]);

  if (!order) {
    return <p className="text-navy/50">Comanda nu a fost găsită.</p>;
  }

  const o = order as Order;
  const orderItems = (items as OrderItem[]) ?? [];

  // Luăm prețurile de achiziție curente ale produselor din comandă,
  // ca să calculăm profitul (vânzare - cost) pentru fiecare produs.
  const productIds = orderItems.map((i) => i.product_id).filter((id): id is string => !!id);
  const { data: products } =
    productIds.length > 0
      ? await supabase.from("products").select("id, cost_price").in("id", productIds)
      : { data: [] };

  const costMap = new Map((products ?? []).map((p) => [p.id, p.cost_price as number | null]));

  const itemsProfit = orderItems.reduce((sum, item) => {
    const cost = item.product_id ? costMap.get(item.product_id) ?? 0 : 0;
    return sum + (item.unit_price - cost) * item.quantity;
  }, 0);
  const estimatedProfit = itemsProfit + DELIVERY_FEE;

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title={`Comanda #${o.order_number}`}
        description={new Date(o.created_at).toLocaleString("ro-RO", {
          timeZone: "Europe/Bucharest",
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
        back={{ href: "/admin/comenzi", label: "Comenzi" }}
        action={<OrderStatusSelect orderId={o.id} status={o.status} />}
      />

      <div className="bg-white rounded-2xl p-5 mb-5 shadow-sm">
        <p className="font-display font-bold text-lg text-navy mb-3">{o.customer_name}</p>
        <div className="text-sm text-navy/75 space-y-2.5">
          <p className="flex items-center gap-3">
            <Phone size={16} className="text-navy/40 shrink-0" />
            <a href={`tel:${o.customer_phone}`} className="font-semibold text-coral">
              {o.customer_phone}
            </a>
          </p>
          {o.customer_email && (
            <p className="flex items-center gap-3">
              <Mail size={16} className="text-navy/40 shrink-0" />
              {o.customer_email}
            </p>
          )}
          <p className="flex items-start gap-3">
            <MapPin size={16} className="text-navy/40 shrink-0 mt-0.5" />
            {o.customer_address}
          </p>
          {o.delivery_slot && (
            <p className="flex items-center gap-3">
              <CalendarClock size={16} className="text-navy/40 shrink-0" />
              {o.delivery_slot}
            </p>
          )}
          {o.courier_name && (
            <p className="flex items-center gap-3">
              <Truck size={16} className="text-navy/40 shrink-0" />
              Curier: {o.courier_name}
            </p>
          )}
          {o.notes && (
            <p className="flex items-start gap-3 bg-amber-50 rounded-xl p-3 text-amber-900">
              <StickyNote size={16} className="shrink-0 mt-0.5" />
              {o.notes}
            </p>
          )}
        </div>
      </div>

      {o.status === "in_livrare" && <LocationBroadcaster orderId={o.id} />}

      <div className="bg-white rounded-2xl overflow-hidden divide-y divide-kraft/60 shadow-sm">
        <p className="px-5 py-4 font-display font-bold text-lg text-navy">Produse comandate</p>
        {orderItems.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
            <div className="min-w-0">
              <p className="font-semibold text-navy">{item.product_name}</p>
              <p className="text-sm text-navy/60">
                {item.quantity} × {item.unit_price.toFixed(2)} lei
              </p>
            </div>
            <p className="font-display font-bold text-coral shrink-0">{item.subtotal.toFixed(2)} lei</p>
          </div>
        ))}
        <div className="px-5 py-4 bg-kraft/20">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-navy">Total comandă</span>
            <span className="font-display font-bold text-xl text-coral">{o.total.toFixed(2)} lei</span>
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-xs text-seafoam font-semibold">Profit estimat (produse + livrare 40 lei)</span>
            <span className="text-sm font-bold text-seafoam">{estimatedProfit.toFixed(2)} lei</span>
          </div>
        </div>
      </div>
    </div>
  );
}
