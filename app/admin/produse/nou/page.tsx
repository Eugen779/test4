import { createClient } from "@/lib/supabase-server";
import ProductForm from "@/components/admin/ProductForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Category } from "@/lib/types";

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("display_order");

  return (
    <div>
      <AdminPageHeader title="Produs nou" back={{ href: "/admin/produse", label: "Produse" }} />
      <ProductForm categories={(categories as Category[]) ?? []} />
    </div>
  );
}
