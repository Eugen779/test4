import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import ReorderableCategoryList from "@/components/admin/ReorderableCategoryList";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Category } from "@/lib/types";

export const revalidate = 0;

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("display_order");

  return (
    <div>
      <AdminPageHeader
        title="Categorii"
        description="Ordinea din magazin se schimbă cu săgețile."
        action={
          <Link
            href="/admin/categorii/noua"
            className="inline-flex items-center gap-1.5 bg-coral hover:bg-coralDark text-cream font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Categorie nouă</span>
            <span className="sm:hidden">Nouă</span>
          </Link>
        }
      />
      <ReorderableCategoryList categories={(categories as Category[]) ?? []} />
    </div>
  );
}
