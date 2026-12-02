import BannerForm from "@/components/admin/BannerForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function NewBannerPage() {
  return (
    <div>
      <AdminPageHeader title="Banner nou" back={{ href: "/admin/bannere", label: "Bannere" }} />
      <BannerForm />
    </div>
  );
}
