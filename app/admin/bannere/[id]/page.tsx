import { createClient } from "@/lib/supabase-server";
import BannerForm from "@/components/admin/BannerForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Banner } from "@/lib/types";

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: banner } = await supabase.from("banners").select("*").eq("id", id).single();

  return (
    <div>
      <AdminPageHeader title="Editează banner" back={{ href: "/admin/bannere", label: "Bannere" }} />
      <BannerForm initial={banner as Banner} />
    </div>
  );
}
