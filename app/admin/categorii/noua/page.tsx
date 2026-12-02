import CategoryForm from "@/components/admin/CategoryForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function NewCategoryPage() {
  return (
    <div>
      <AdminPageHeader title="Categorie nouă" back={{ href: "/admin/categorii", label: "Categorii" }} />
      <CategoryForm />
    </div>
  );
}
