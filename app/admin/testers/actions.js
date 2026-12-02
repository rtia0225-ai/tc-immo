"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import crypto from "crypto";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: myProfile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!myProfile?.is_admin) redirect("/dashboard");
  return { supabase, user };
}

// Crée un compte client "testeur" complet et fonctionnel (profil approuvé
// immédiatement) ainsi qu'un lien à usage unique qui connecte directement
// la personne qui clique dessus, sans mot de passe à saisir : elle atterrit
// sur le tableau de bord déjà connectée, et tous les boutons (contacter un
// professionnel, démarrer un projet, etc.) fonctionnent comme pour un vrai
// client, puisque c'en est un.
export async function createTesterAccount(formData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();

  const label = (formData.get("label") || "").trim() || null;
  const suffix = crypto.randomBytes(4).toString("hex");
  const email = `testeur.${suffix}@tc-immo-test.local`;
  const password = crypto.randomBytes(18).toString("base64url");
  const fullName = label || `Testeur ${suffix}`;

  // Un déclencheur en base de données (handle_new_user) crée déjà
  // automatiquement le profil "client" (approuvé) dès que le compte auth
  // est créé, à partir de ces métadonnées — il ne faut pas réinsérer un
  // profil nous-mêmes ensuite, sinon ça entre en conflit (clé déjà prise)
  // avec la ligne que le déclencheur vient de créer.
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "client", country: "Côte d'Ivoire" },
  });

  if (createError || !created?.user) {
    redirect("/admin/testers?error=" + encodeURIComponent(createError?.message || "Création du compte impossible"));
  }

  const newUserId = created.user.id;

  const token = crypto.randomBytes(18).toString("base64url");
  const { error: tokenError } = await admin.from("tester_accounts").insert({
    token,
    label,
    email,
    password,
    user_id: newUserId,
    created_by: user.id,
  });

  if (tokenError) {
    await admin.auth.admin.deleteUser(newUserId);
    redirect("/admin/testers?error=" + encodeURIComponent(tokenError.message));
  }

  redirect("/admin/testers?created=" + token);
}

// Supprime complètement un compte testeur (le lien et le compte client
// lui-même, pour ne pas laisser traîner des comptes de test inutilisés).
export async function deleteTesterAccount(formData) {
  const id = formData.get("id");
  const admin = createAdminClient();
  await requireAdmin();

  const { data: tester } = await admin.from("tester_accounts").select("user_id").eq("id", id).maybeSingle();
  if (tester?.user_id) {
    await admin.auth.admin.deleteUser(tester.user_id);
  }
  await admin.from("tester_accounts").delete().eq("id", id);
  redirect("/admin/testers");
}
