import { createClient } from "@/lib/supabase-server";
import SettingsForm from "@/components/admin/SettingsForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Settings } from "@/lib/types";

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase.from("settings").select("*").eq("id", 1).single();

  return (
    <div>
      <AdminPageHeader title="Setări" description="Aspectul magazinului, comanda minimă și accesul curierilor." />
      <SettingsForm initial={settings as Settings} />
    </div>
  );
}
