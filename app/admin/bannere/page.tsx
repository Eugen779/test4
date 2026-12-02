import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { ActiveBadge } from "@/components/admin/StatusBadge";
import type { Banner } from "@/lib/types";

export const revalidate = 0;

export default async function AdminBannersPage() {
  const supabase = await createClient();
  const { data: banners } = await supabase.from("banners").select("*").order("display_order");

  return (
    <div>
      <AdminPageHeader
        title="Bannere & Homepage"
        description="Aceste bannere apar în slider-ul din capul paginii principale, în ordinea de mai jos."
        action={
          <Link
            href="/admin/bannere/nou"
            className="inline-flex items-center gap-1.5 bg-coral hover:bg-coralDark text-cream font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Banner nou</span>
            <span className="sm:hidden">Nou</span>
          </Link>
        }
      />

      <div className="space-y-3">
        {((banners as Banner[]) ?? []).map((b) => (
          <Link
            key={b.id}
            href={`/admin/bannere/${b.id}`}
            className="flex items-center gap-4 bg-white rounded-2xl p-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className="w-28 h-[4.5rem] rounded-xl bg-kraft overflow-hidden shrink-0">
              <Image src={b.image_url} alt="" width={112} height={72} className="object-cover w-full h-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-navy truncate">{b.title || "(fără titlu)"}</p>
              <p className="text-sm text-navy/60 truncate">{b.subtitle}</p>
            </div>
            <ActiveBadge active={b.is_active} />
          </Link>
        ))}
        {(!banners || banners.length === 0) && (
          <p className="p-8 text-center text-navy/50 bg-white rounded-2xl shadow-sm">Niciun banner încă.</p>
        )}
      </div>
    </div>
  );
}
