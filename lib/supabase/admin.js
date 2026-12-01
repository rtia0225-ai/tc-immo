import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Client "service role" : ne jamais l'exposer au navigateur. Utilisé
// uniquement dans des Server Actions / Route Handlers, pour des opérations
// qui doivent contourner les règles RLS (ex: créer un compte sans que la
// personne soit déjà connectée — flux d'invitation d'un professionnel).
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
