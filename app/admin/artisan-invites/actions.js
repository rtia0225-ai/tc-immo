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

export async function createArtisanInvite(formData) {
  const { supabase, user } = await requireAdmin();

  const fullName = (formData.get("fullName") || "").trim();
  const phone = (formData.get("phone") || "").trim() || null;
  const trade = formData.get("trade") || null;
  const city = (formData.get("city") || "").trim() || null;
  const services = formData.getAll("services");
  const bio = (formData.get("bio") || "").trim() || null;
  const yearsExperience = formData.get("yearsExperience") ? Number(formData.get("yearsExperience")) : null;
  const pricingInfo = (formData.get("pricingInfo") || "").trim() || null;
  const mobileMoneyOperator = formData.get("mobileMoneyOperator") || null;
  const mobileMoneyNumber = (formData.get("mobileMoneyNumber") || "").trim() || null;
  const preApproved = formData.get("preApproved") === "on";

  if (!fullName) {
    redirect("/admin/artisan-invites?error=" + encodeURIComponent("Le nom complet est obligatoire."));
  }

  const token = crypto.randomBytes(18).toString("base64url");

  const { error } = await supabase.from("artisan_invites").insert({
    token,
    full_name: fullName,
    phone,
    trade,
    city,
    services,
    bio,
    years_experience: yearsExperience,
    pricing_info: pricingInfo,
    mobile_money_operator: mobileMoneyOperator,
    mobile_money_number: mobileMoneyNumber,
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
