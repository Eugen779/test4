"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Email sau parolă greșită.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy via-navy to-coralDark/80 flex items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="bg-cream rounded-3xl p-8 w-full max-w-sm shadow-2xl">
        <div className="flex flex-col items-center text-center mb-7">
          <Image src="/images/logo.png" alt="Ocean Produs" width={84} height={84} className="w-20 h-20 mb-3 drop-shadow-md" priority />
          <h1 className="font-display font-bold text-2xl text-navy">Ocean Produs</h1>
          <p className="text-navy/60 text-sm">Autentificare administrator</p>
        </div>

        <label className="block text-sm font-semibold text-navy mb-1.5" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4"
        />

        <label className="block text-sm font-semibold text-navy mb-1.5" htmlFor="password">
          Parolă
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-5"
        />

        {error && <p className="text-coral text-sm font-medium bg-coral/10 rounded-xl px-3 py-2 mb-4">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-coral hover:bg-coralDark text-cream font-display font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg disabled:opacity-60 disabled:hover:shadow-md"
        >
          {loading ? "Se conectează..." : "Conectează-te"}
        </button>
      </form>
    </div>
  );
}
