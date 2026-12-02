import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import ReorderableProductList from "@/components/admin/ReorderableProductList";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Product } from "@/lib/types";

export const revalidate = 0;

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data: products } = await supabase.from("products").select("*").order("display_order");

  return (
    <div>
      <AdminPageHeader
        title="Produse"
        description="Caută, filtrează și editează produsele. Ordinea din magazin se schimbă cu săgețile."
        action={
          <Link
            href="/admin/produse/nou"
            className="inline-flex items-center gap-1.5 bg-coral hover:bg-coralDark text-cream font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Produs nou</span>
            <span className="sm:hidden">Nou</span>
          </Link>
        }
      />
      <ReorderableProductList products={(products as Product[]) ?? []} />
    </div>
  );
}
