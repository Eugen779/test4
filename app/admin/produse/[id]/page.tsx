import { createClient } from "@/lib/supabase-server";
import ProductForm from "@/components/admin/ProductForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Category, Product } from "@/lib/types";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: categories }, { data: product }] = await Promise.all([
    supabase.from("categories").select("*").order("display_order"),
    supabase.from("products").select("*").eq("id", id).single(),
  ]);

  return (
    <div>
      <AdminPageHeader
        title="Editează produs"
        description={(product as Product | null)?.name}
        back={{ href: "/admin/produse", label: "Produse" }}
      />
      <ProductForm categories={(categories as Category[]) ?? []} initial={product as Product} />
    </div>
  );
}
