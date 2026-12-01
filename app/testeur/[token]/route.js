import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Lien testeur à usage "zéro clic" : on ouvre ce lien, on est connecté
// directement sur un vrai compte client, et on atterrit sur le tableau de
// bord — sans mot de passe à saisir. Le mot de passe du compte testeur
// n'est jamais exposé : il reste côté serveur et sert uniquement ici, à
// chaque visite, pour reconstituer la session (cookies().set() ne
// fonctionne que dans un Route Handler ou une Server Action, pas pendant
// le rendu d'un Server Component — d'où ce fichier route.js dédié).
export async function GET(request, { params }) {
  const admin = createAdminClient();
  const { data: tester } = await admin
    .from("tester_accounts")
    .select("email, password")
    .eq("token", params.token)
    .maybeSingle();

  if (!tester) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: tester.email,
    password: tester.password,
  });

  if (error) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  await admin.from("tester_accounts").update({ last_used_at: new Date().toISOString() }).eq("token", params.token);

  return NextResponse.redirect(new URL("/dashboard", request.url));
}
