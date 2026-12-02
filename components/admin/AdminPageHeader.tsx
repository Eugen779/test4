import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Antet comun pentru paginile din admin: titlu, descriere, buton „înapoi” și o acțiune în dreapta.
export default function AdminPageHeader({
  title,
  description,
  back,
  action,
}: {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="inline-flex items-center gap-0.5 text-sm font-semibold text-navy/60 hover:text-coral mb-2 -ml-1"
        >
          <ChevronLeft size={16} />
          {back.label}
        </Link>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy leading-tight">{title}</h1>
          {description && <p className="text-sm text-navy/60 mt-1 max-w-2xl">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
