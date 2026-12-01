"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { toAuthIdentity } from "@/lib/authIdentity";
import { redirect } from "next/navigation";

export async function claimArtisanInvite(formData) {
  const token = formData.get("token");
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");

  if (!password || password.length < 8) {
    redirect(`/invite/${token}?error=${encodeURIComponent("Le mot de passe doit faire au moins 8 caractères.")}`);
  }
  if (password !== confirmPassword) {
    redirect(`/invite/${token}?error=${encodeURIComponent("Les deux mots de passe ne correspondent pas.")}`);
  }

  const admin = createAdminClient();

  const { data: invite } = await admin
    .from("artisan_invites")
    .select("*")
    .eq("token", token)
    .is("used_at", null)
    .maybeSingle();

  if (!invite) {
    redirect(`/invite/${token}?error=${encodeURIComponent("Ce lien d'invitation n'est plus valide. Contactez TCHolding-Immo.")}`);
  }

  const { email, phone } = toAuthIdentity(invite.phone || invite.full_name);

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: invite.full_name, role: "artisan" },
  });

  if (createError) {
    redirect(`/invite/${token}?error=${encodeURIComponent(createError.message)}`);
  }

  const userId = created.user.id;

  await admin.from("profiles").insert({
    id: userId,
    full_name: invite.full_name,
    role: "artisan",
    phone: invite.phone,
    city: invite.city,
    country: "Côte d'Ivoire",
    approval_status: invite.pre_approved ? "approved" : "pending",
  });

  await admin.from("artisan_profiles").insert({
    id: userId,
    trade: invite.trade || "Non spécifié",
    bio: invite.bio,
    years_experience: invite.years_experience || 0,
    pricing_info: invite.pricing_info,
    mobility_scope: "selected",
    mobility_cities: invite.city ? [invite.city] : [],
    services: invite.services || [],
    mobile_money_operator: invite.mobile_money_operator,
    mobile_money_number: invite.mobile_money_number,
  });

  await admin
    .from("artisan_invites")
    .update({ used_at: new Date().toISOString(), user_id: userId })
    .eq("id", invite.id);

  // Ouvre une vraie session (cookies) avec les identifiants qu'on vient de
  // créer, pour que la personne arrive déjà connectée sur son espace.
  const supabase = createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    redirect("/auth/login?info=" + encodeURIComponent("Votre compte est prêt, connectez-vous avec le mot de passe que vous venez de créer."));
  }

  redirect("/dashboard/infos?welcome=1");
}
