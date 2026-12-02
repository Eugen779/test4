import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { THEME_CACHE_TAG } from "@/lib/themes";

// Apelat din admin după ce schimbi tema, ca site-ul să o afișeze imediat
// (fără să aștepți expirarea cache-ului). Doar adminul logat are voie.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  revalidateTag(THEME_CACHE_TAG);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
