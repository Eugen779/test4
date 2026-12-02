import { createClient } from "@/lib/supabase-server";
import CategoryForm from "@/components/admin/CategoryForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Category } from "@/lib/types";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase.from("categories").select("*").eq("id", id).single();

  return (
    <div>
      <AdminPageHeader
        title="Editează categorie"
        description={(category as Category | null)?.name}
        back={{ href: "/admin/categorii", label: "Categorii" }}
      />
      <CategoryForm initial={category as Category} />
    </div>
  );
}
