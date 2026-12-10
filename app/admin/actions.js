"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { sendPush } from "@/lib/notifications";

async function requireAdmin(supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/dashboard");
  return user;
}

export async function addAdminNote(formData) {
  const supabase = createClient();
  const user = await requireAdmin(supabase);

  const artisanId = formData.get("artisanId");
  const note = formData.get("note");

  await supabase.from("artisan_admin_notes").insert({
    artisan_id: artisanId,
    note,
    created_by: user.id,
  });

  // L'artisan est notifié qu'une remarque a été laissée sur son profil,
  // pour qu'il comprenne pourquoi quelque chose a pu être modifié.
  await sendPush(
    artisanId,
    "Remarque sur votre profil",
    "L'équipe TCHolding-Immo a laissé une remarque sur votre profil. Consultez-la dans votre espace.",
    "/dashboard/profile"
  );

  redirect(`/admin/artisans/${artisanId}`);
}

export async function toggleVerified(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const artisanId = formData.get("artisanId");
  const isVerified = formData.get("isVerified") === "true";

  await supabase
    .from("artisan_profiles")
    .update({ is_verified: !isVerified })
    .eq("id", artisanId);

  redirect(`/admin/artisans/${artisanId}`);
}

// Suspendre un artisan le retire de la recherche publique, il reste
// inscrit, ses données restent visibles côté admin, mais les clients ne
// peuvent plus le trouver ni le contacter tant qu'il est suspendu.
export async function toggleSuspended(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const artisanId = formData.get("artisanId");
  const isSuspended = formData.get("isSuspended") === "true";
  const returnTo = formData.get("returnTo") || `/admin/artisans/${artisanId}`;

  await supabase
    .from("artisan_profiles")
    .update({ is_suspended: !isSuspended })
    .eq("id", artisanId);

  redirect(returnTo);
}

// Approuve un compte en attente (client ou artisan), jusqu'au lancement
// officiel, chaque nouvelle inscription reste bloquée sans cette action.
export async function approveAccount(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const userId = formData.get("userId");

  await supabase
    .from("profiles")
    .update({ approval_status: "approved" })
    .eq("id", userId);

  await sendPush(
    userId,
    "Compte validé",
    "Votre compte TCHolding-Immo a été validé, vous avez maintenant accès à votre espace.",
    "/dashboard"
  );

  redirect("/admin/pending");
}

export async function rejectAccount(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const userId = formData.get("userId");

  await supabase
    .from("profiles")
    .update({ approval_status: "rejected" })
    .eq("id", userId);

  redirect("/admin/pending");
}

// Suppression définitive d'un profil (client ou professionnel) par un
// admin. Passe par le RPC admin_delete_account (SECURITY DEFINER) qui
// supprime la ligne dans auth.users : tout le reste (profils, projets,
// photos, messages...) dépend de cette ligne par cascade.
export async function deleteProfile(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const userId = formData.get("userId");
  const returnTo = formData.get("returnTo") || "/admin/artisans";
  // Vers quelle liste revenir après suppression (fiche artisan ou fiche
  // client) : la fiche elle-même n'existe plus une fois le profil supprimé.
  const listPath = formData.get("listPath") || "/admin/artisans";

  const { error } = await supabase.rpc("admin_delete_account", { p_user_id: userId });

  if (error) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent(error.message)}`);
  }

  redirect(`${listPath}?success=${encodeURIComponent("Profil supprimé")}`);
}

// Gestion des sections de contenu modifiables (page "Comment ça marche",
// "Ressources", et potentiellement d'autres pages plus tard).

// Transforme le texte "Titre | URL" (une ligne par lien) en tableau JSON.
function parseLinks(rawLinks) {
  if (!rawLinks) return [];
  return rawLinks
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split("|").map((s) => s.trim());
      return url ? { label: label || url, url } : null;
    })
    .filter(Boolean);
}

export async function addPageSection(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const page = formData.get("page");
  const title = formData.get("title");
  const body = formData.get("body");
  const orderIndex = formData.get("orderIndex");
  const links = parseLinks(formData.get("links"));
  const imageUrl = formData.get("imageUrl") || null;

  await supabase.from("page_sections").insert({
    page,
    title,
    body,
    order_index: Number(orderIndex) || 0,
    links,
    image_url: imageUrl,
  });

  redirect(`/admin/content?page=${page}`);
}

export async function updatePageSection(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const id = formData.get("id");
  const page = formData.get("page");
  const title = formData.get("title");
  const body = formData.get("body");
  const orderIndex = formData.get("orderIndex");
  const links = parseLinks(formData.get("links"));
  const imageUrl = formData.get("imageUrl") || null;

  await supabase
    .from("page_sections")
    .update({ title, body, order_index: Number(orderIndex) || 0, links, image_url: imageUrl, updated_at: new Date().toISOString() })
    .eq("id", id);

  redirect(`/admin/content?page=${page}`);
}

export async function deletePageSection(formData) {
  const supabase = createClient();
  await requireAdmin(supabase);

  const id = formData.get("id");
  const page = formData.get("page");

  await supabase.from("page_sections").delete().eq("id", id);

  redirect(`/admin/content?page=${page}`);
}
