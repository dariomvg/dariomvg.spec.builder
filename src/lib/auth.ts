import { redirect } from "next/navigation";
import { authConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

// Verifica la sesión en el servidor. Úsalo al inicio de cada Server Action
// y de cada consulta de datos: el proxy no protege los POST.
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect(authConfig.loginRoute);
  }

  return { supabase, userId: data.claims.sub };
}
