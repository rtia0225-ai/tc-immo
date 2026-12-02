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

  // Marqué is_tester pour que les professionnels de test (architecte,
  // ingénieur, chef de chantier) lui apparaissent dans les recherches —
  // comme un vrai client, mais avec le jeu de pros fictifs visible en plus.
  await admin.from("profiles").update({ is_tester: true }).eq("id", newUserId);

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

const BOT_TRADES = {
  architecte: {
    trade: "Architecture",
    label: "Architecte",
    bio: "Architecte spécialisé dans les projets résidentiels en Côte d'Ivoire, suivi de la conception jusqu'au permis de construire.",
  },
  ingenieur: {
    trade: "Ingénieur génie civil",
    label: "Ingénieur génie civil",
    bio: "Ingénieur génie civil, études de structure et plans de ferraillage pour constructions résidentielles.",
  },
  technicien: {
    trade: "Chef de chantier",
    label: "Chef de chantier",
    bio: "Chef de chantier expérimenté, suivi quotidien de l'avancement des travaux sur site.",
  },
};

// Crée un compte professionnel "robot" (architecte, ingénieur ou chef de
// chantier) qui répond et agit automatiquement à la place d'un vrai
// professionnel : réponse aux messages, dépôt des livrables et validation
// des étapes dès que le client paie, confirmation des rendez-vous proposés
// — tout sauf l'appel vidéo lui-même (cf. déclencheurs en base de données).
// Ce compte est un vrai professionnel approuvé, mais marqué is_test_bot
// pour ne jamais apparaître dans les recherches publiques : seul un
// testeur qui a le lien direct de son profil peut le trouver.
export async function createBotProfile(formData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();

  const kind = formData.get("kind");
  const preset = BOT_TRADES[kind];
  if (!preset) {
    redirect("/admin/testers?error=" + encodeURIComponent("Métier de professionnel de test invalide."));
  }

  const customName = (formData.get("fullName") || "").trim();
  const suffix = crypto.randomBytes(4).toString("hex");
  const email = `bot.${kind}.${suffix}@tc-immo-test.local`;
  const password = crypto.randomBytes(18).toString("base64url");
  const fullName = customName || `${preset.label} (test)`;
  const phone = `+225${String(Math.floor(1000000000 + Math.random() * 8999999999)).slice(0, 10)}`;

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role: "artisan",
      phone,
      country: "Côte d'Ivoire",
      trade: preset.trade,
      bio: preset.bio,
      years_experience: "8",
      mobility_scope: "all",
    },
  });

  if (createError || !created?.user) {
    redirect("/admin/testers?error=" + encodeURIComponent(createError?.message || "Création du professionnel de test impossible"));
  }

  const newUserId = created.user.id;

  // Le déclencheur handle_new_user crée déjà le profil (en attente, car
  // artisan) et la fiche artisan_profiles correspondante : on approuve et
  // on marque le compte comme professionnel de test, invisible du public.
  const { error: updateError } = await admin
    .from("profiles")
    .update({ approval_status: "approved", is_test_bot: true })
    .eq("id", newUserId);

  if (updateError) {
    await admin.auth.admin.deleteUser(newUserId);
    redirect("/admin/testers?error=" + encodeURIComponent(updateError.message));
  }

  redirect("/admin/testers?botCreated=" + newUserId);
}

export async function deleteBotProfile(formData) {
  const id = formData.get("id");
  await requireAdmin();
  const admin = createAdminClient();
  await admin.auth.admin.deleteUser(id);
  redirect("/admin/testers");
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
