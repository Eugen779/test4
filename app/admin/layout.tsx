"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Image as ImageIcon,
  Settings,
  Truck,
  ExternalLink,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase-client";

type NavLink = { href: string; label: string; icon: typeof Package; exact?: boolean; badge?: "orders" };

const groups: { title: string | null; links: NavLink[] }[] = [
  { title: null, links: [{ href: "/admin", label: "Prezentare generală", icon: LayoutDashboard, exact: true }] },
  {
    title: "Catalog",
    links: [
      { href: "/admin/produse", label: "Produse", icon: Package },
      { href: "/admin/categorii", label: "Categorii", icon: Tags },
      { href: "/admin/bannere", label: "Bannere & Homepage", icon: ImageIcon },
    ],
  },
  {
    title: "Vânzări",
    links: [
      { href: "/admin/comenzi", label: "Comenzi", icon: ShoppingCart, badge: "orders" },
      { href: "/admin/livrare", label: "Livrare", icon: Truck },
    ],
  },
  { title: "Sistem", links: [{ href: "/admin/setari", label: "Setări", icon: Settings }] },
];

const allLinks = groups.flatMap((g) => g.links);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [newOrders, setNewOrders] = useState(0);
  const isLogin = pathname === "/admin/login";

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  // Numărul de comenzi noi, afișat ca insignă în meniu; se reîmprospătează singur din minut în minut
  useEffect(() => {
    if (isLogin) return;
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const { count } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "noua");
      if (!cancelled) setNewOrders(count ?? 0);
    }
    load();
    const t = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [pathname, isLogin]);

  // Pe mobil, pastilele de meniu derulează singure până la pagina curentă
  useEffect(() => {
    document.querySelector('[data-admin-pill="active"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  // Pagina de autentificare nu are meniu
  if (isLogin) {
    return (
      <div data-theme="default" className="admin-ui">
        {children}
      </div>
    );
  }

  return (
    <div data-theme="default" className="admin-ui min-h-screen flex bg-cream">
      {/* Meniu lateral (desktop) */}
      <aside className="w-64 shrink-0 bg-navy text-cream hidden sm:flex flex-col sticky top-0 h-screen overflow-y-auto">
        <Link href="/admin" className="flex items-center gap-3 px-5 pt-6 pb-5">
          <Image src="/images/logo.png" alt="" width={44} height={44} className="w-11 h-11 rounded-full bg-cream/90" />
          <div>
            <p className="font-display font-bold text-lg leading-tight">Ocean Produs</p>
            <p className="text-cream/50 text-xs">Panou de administrare</p>
          </div>
        </Link>

        <nav className="flex-1 px-3 pb-4 space-y-5">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.title && (
                <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream/40">
                  {g.title}
                </p>
              )}
              <div className="flex flex-col gap-1">
                {g.links.map((l) => {
                  const active = isActive(l.href, l.exact);
                  const Icon = l.icon;
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-coral text-cream shadow-md"
                          : "text-cream/75 hover:bg-cream/10 hover:text-cream"
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />
                      <span className="flex-1">{l.label}</span>
                      {l.badge === "orders" && newOrders > 0 && (
                        <span
                          className={`min-w-[1.4rem] text-center text-xs font-bold px-1.5 py-0.5 rounded-full ${
                            active ? "bg-cream text-coral" : "bg-coral text-cream"
                          }`}
                        >
                          {newOrders}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-3 pb-4 pt-3 border-t border-cream/10 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream/70 hover:text-cream hover:bg-cream/10"
          >
            <ExternalLink size={18} />
            Vezi magazinul
          </a>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Bară de sus (mobil): nume + meniu cu pastile */}
        <div className="sm:hidden sticky top-0 z-20 bg-navy text-cream shadow-md">
          <div className="flex items-center justify-between px-4 pt-3">
            <Link href="/admin" className="flex items-center gap-2">
              <Image src="/images/logo.png" alt="" width={28} height={28} className="w-7 h-7 rounded-full bg-cream/90" />
              <span className="font-display font-bold">Ocean Produs</span>
            </Link>
            <a href="/" target="_blank" rel="noreferrer" className="text-cream/70 p-1" aria-label="Vezi magazinul">
              <ExternalLink size={18} />
            </a>
          </div>
          <div className="admin-scroll-x overflow-x-auto flex gap-2 px-3 py-3">
            {allLinks.map((l) => {
              const active = isActive(l.href, l.exact);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  data-admin-pill={active ? "active" : undefined}
                  className={`flex items-center gap-1.5 text-sm font-medium whitespace-nowrap px-3.5 py-2 rounded-full ${
                    active ? "bg-coral text-cream" : "text-cream/75 bg-cream/10"
                  }`}
                >
                  <l.icon size={15} />
                  {l.label}
                  {l.badge === "orders" && newOrders > 0 && (
                    <span className="bg-cream text-coral text-xs font-bold px-1.5 rounded-full">{newOrders}</span>
                  )}
                </Link>
              );
            })}
            <span className="shrink-0 w-1" />
          </div>
        </div>

        <main key={pathname} className="max-w-5xl mx-auto p-4 sm:p-8 pb-24 admin-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
