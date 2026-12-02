"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-client";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/admin/login");
        router.refresh();
      }}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream/70 hover:text-cream hover:bg-cream/10 w-full text-left"
    >
      <LogOut size={18} />
      Deconectare
    </button>
  );
}
