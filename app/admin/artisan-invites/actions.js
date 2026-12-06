"use server";

import { createClient } from "@/lib/supabase/server";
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

// Rose ne renseigne rien sur la personne elle-même : le lien généré pointe
// vers le vrai formulaire d'inscription, où le professionnel saisit
// lui-même toutes ses informations. Le seul effet de l'invitation est de
// sauter l'étape "rendez-vous visio" (déjà fait par Rose en direct) et de
// marquer le compte comme déjà approuvé.
export async function createArtisanInvite(formData) {
  const { supabase, user } = await requireAdmin();

  const note = (formData.get("note") || "").trim() || null;
  const preApproved = formData.get("preApproved") === "on";
  const trade = (formData.get("trade") || "").trim() || null;

  const token = crypto.randomBytes(18).toString("base64url");

  const { error } = await supabase.from("artisan_invites").insert({
    token,
    note,
    trade,
    pre_approved: preApproved,
    created_by: user.id,
  });

  if (error) {
    redirect("/admin/artisan-invites?error=" + encodeURIComponent(error.message));
  }

  redirect("/admin/artisan-invites?created=" + token);
}

export async function deleteArtisanInvite(formData) {
  const { supabase } = await requireAdmin();
  const id = formData.get("id");
  await supabase.from("artisan_invites").delete().eq("id", id).is("used_at", null);
  redirect("/admin/artisan-invites");
}
