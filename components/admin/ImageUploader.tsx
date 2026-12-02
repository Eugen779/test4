"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase-client";

// Componentă de upload: alegi o poză de pe telefon/calculator,
// se urcă direct în Supabase Storage (bucket "images") și primești URL-ul public.
export default function ImageUploader({
  value,
  onChange,
  label = "Imagine",
}: {
  value: string | null;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("images").upload(path, file);
    if (uploadError) {
      setError("Încărcarea a eșuat. Încearcă din nou.");
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("images").getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
    e.target.value = ""; // permite alegerea aceleiași poze a doua oară
  }

  return (
    <div>
      <p className="block text-sm font-semibold text-navy mb-1.5">{label}</p>
      {value && (
        <div className="w-40 h-40 rounded-xl overflow-hidden mb-3 bg-kraft border border-kraft">
          <Image src={value} alt="" width={160} height={160} className="object-cover w-full h-full" />
        </div>
      )}
      <label
        className={`inline-flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-kraftDark px-4 py-3 text-sm font-semibold text-navy/70 hover:border-coral hover:text-coral hover:bg-coral/5 focus-within:border-coral transition-colors ${
          uploading ? "opacity-60 pointer-events-none" : ""
        }`}
      >
        {uploading ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
        {uploading ? "Se încarcă..." : value ? "Schimbă imaginea" : "Alege o imagine"}
        <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} className="sr-only" />
      </label>
      {error && <p className="text-sm text-coral mt-1.5">{error}</p>}
    </div>
  );
}
