"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { ensureProfile } from "@/lib/ensureProfile";
import { toAuthIdentity } from "@/lib/authIdentity";
import { containsPhoneNumber, containsEmailAddress, containsExternalPlatformMention } from "@/lib/phoneFilter";
import { countWords, MIN_BIO_WORDS } from "@/lib/profileCompletion";

export async function signup(formData) {
  const supabase = createClient();

  const identifier = formData.get("identifier"); // email OU numéro de téléphone
  const password = formData.get("password");
  // Saisis séparément sur le formulaire (prénom, nom) puis recombinés ici,
  // prénom en premier : firstNameOnly() (lib/displayName.js) prend déjà le
  // premier mot de full_name, donc rien d'autre à changer pour que le
  // client ne voie jamais que ce prénom. Cf. consigne Rose du 2026-11-25.
  const firstName = (formData.get("firstName") || "").trim();
  const lastName = (formData.get("lastName") || "").trim();
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const role = formData.get("role"); // 'client' ou 'artisan'
  const city = formData.get("city");
  const country = formData.get("country");
  const redirectTo = formData.get("redirect"); // page à retrouver après connexion
  const confirmAdult = formData.get("confirmAdult");
  const acceptTerms = formData.get("acceptTerms");

  // Vérifié aussi côté serveur : la case cochée côté navigateur peut être
  // contournée par quelqu'un qui le ferait exprès.
  if (!confirmAdult || !acceptTerms) {
    const message = "Vous devez confirmer être majeur(e) et accepter les CGU pour vous inscrire.";
    const url = redirectTo
      ? `/auth/signup?redirect=${encodeURIComponent(redirectTo)}&error=${encodeURIComponent(message)}`
      : `/auth/signup?error=${encodeURIComponent(message)}`;
    return redirect(url);
  }

  // Les clients doivent obligatoirement s'inscrire avec une vraie adresse
  // e-mail (pour être certain de pouvoir les recontacter) : le numéro de
  // téléphone n'est pas accepté comme identifiant pour eux. Vérifié aussi
  // côté serveur car le champ email côté navigateur peut être contourné.
  if (role === "client" && !identifier?.includes("@")) {
    const message = "L'inscription en tant que client se fait obligatoirement avec une adresse e-mail, le numéro de téléphone n'est pas accepté.";
    const url = redirectTo
      ? `/auth/signup?role=client&redirect=${encodeURIComponent(redirectTo)}&error=${encodeURIComponent(message)}`
      : `/auth/signup?role=client&error=${encodeURIComponent(message)}`;
    return redirect(url);
  }

  // Champs supplémentaires, uniquement utilisés si artisan
  const trade = formData.get("trade");
  const bio = formData.get("bio");
  const yearsExperience = formData.get("yearsExperience");
  const pricingInfo = formData.get("pricingInfo");
  const mobilityScope = formData.get("mobilityScope");
  const mobilityCities = formData.getAll("mobilityCities");
  const services = formData.getAll("services");
  const emergencyContactName = formData.get("emergencyContactName");
  const emergencyContactPhone = formData.get("emergencyContactPhone");
  const mobileMoneyOperator = formData.get("mobileMoneyOperator");
  const mobileMoneyNumber = formData.get("mobileMoneyNumber");
  // Champs désactivés dans le formulaire tant que
  // SENSITIVE_PROFILE_DATA_DISABLED est à true : un champ disabled n'est
  // jamais envoyé par le navigateur, donc ces deux valeurs sont déjà null
  // dans ce cas, sans logique supplémentaire à écrire ici.
  const bankName = formData.get("bankName");
  const bankAccountNumber = formData.get("bankAccountNumber");
  const recruitedByTechnicianId = formData.get("recruitedByTechnicianId") || null;
  const interviewSlotId = formData.get("interviewSlotId") || null;
  const inviteTokenRaw = formData.get("inviteToken") || null;

  // Un lien d'invitation envoyé par Rose à un professionnel déjà rencontré
  // en direct : on revérifie le jeton côté serveur (jamais confiance dans
  // un champ caché du formulaire) avant de sauter l'entretien et
  // d'approuver directement le compte.
  let invite = null;
  if (role === "artisan" && inviteTokenRaw) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("artisan_invites")
      .select("id")
      .eq("token", inviteTokenRaw)
      .is("used_at", null)
      .maybeSingle();
    invite = data || null;
  }

  // Ce que le client verra (description, tarification) ne doit jamais
  // contenir de numéro de téléphone, même règle que la messagerie.
  if (role === "artisan" && (containsPhoneNumber(bio) || containsPhoneNumber(pricingInfo))) {
    const qs = new URLSearchParams({ role, ...(redirectTo ? { redirect: redirectTo } : {}) });
    redirect(
      `/auth/signup?${qs.toString()}&error=${encodeURIComponent(
        "Votre description ou votre tarification contient un numéro de téléphone. Retirez-le : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }

  if (role === "artisan" && (containsEmailAddress(bio) || containsEmailAddress(pricingInfo))) {
    const qs = new URLSearchParams({ role, ...(redirectTo ? { redirect: redirectTo } : {}) });
    redirect(
      `/auth/signup?${qs.toString()}&error=${encodeURIComponent(
        "Votre description ou votre tarification contient une adresse e-mail. Retirez-la : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }

  if (role === "artisan" && (containsExternalPlatformMention(bio) || containsExternalPlatformMention(pricingInfo))) {
    const qs = new URLSearchParams({ role, ...(redirectTo ? { redirect: redirectTo } : {}) });
    redirect(
      `/auth/signup?${qs.toString()}&error=${encodeURIComponent(
        "Votre description ou votre tarification mentionne un réseau social, une appli externe, ou le nom d'une entreprise/cabinet. Retirez cette mention : les échanges doivent rester sur la plateforme."
      )}`
    );
  }

  // Description minimale obligatoire (demande de Rose du 10/12/2026) :
  // pas de description vide, trop courte ou qui ne dit rien ("ok", "bon
  // maçon"...). Un petit paragraphe minimum, sur le modèle de l'exemple
  // affiché dans le formulaire.
  if (role === "artisan" && countWords(bio) < MIN_BIO_WORDS) {
    const qs = new URLSearchParams({ role, ...(redirectTo ? { redirect: redirectTo } : {}) });
    redirect(
      `/auth/signup?${qs.toString()}&error=${encodeURIComponent(
        `Votre description est trop courte (au moins ${MIN_BIO_WORDS} mots) : décrivez votre expérience et ce qui vous distingue, comme dans l'exemple affiché.`
      )}`
    );
  }

  const { email, phone } = toAuthIdentity(identifier);

  // Tout part dans les métadonnées du compte : le déclencheur en base de
  // données crée le profil complet (client ou artisan) automatiquement,
  // même si la confirmation d'email retarde la création d'une session.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role,
        phone,
        city,
        country,
        trade,
        bio,
        years_experience: yearsExperience,
        pricing_info: pricingInfo,
        mobility_scope: mobilityScope,
        mobility_cities: mobilityCities,
        services,
        emergency_contact_name: emergencyContactName,
        emergency_contact_phone: emergencyContactPhone,
        mobile_money_operator: mobileMoneyOperator,
        mobile_money_number: mobileMoneyNumber,
        bank_name: bankName,
        bank_account_number: bankAccountNumber,
        recruited_by_technician_id: recruitedByTechnicianId,
        interview_slot_id: invite ? null : interviewSlotId,
        invite_token: invite ? inviteTokenRaw : null,
      },
    },
  });

  if (error) {
    const url = redirectTo
      ? `/auth/signup?redirect=${encodeURIComponent(redirectTo)}&error=${encodeURIComponent(error.message)}`
      : `/auth/signup?error=${encodeURIComponent(error.message)}`;
    return redirect(url);
  }

  // Par sécurité (contre l'énumération d'emails), Supabase ne renvoie
  // jamais d'erreur explicite quand l'email/numéro existe déjà : il
  // répond "succès" avec un tableau d'identités vide. C'est le seul
  // signal disponible pour détecter un compte déjà existant.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    const message = "Un compte existe déjà avec ce numéro ou cet email.";
    const url = redirectTo
      ? `/auth/signup?redirect=${encodeURIComponent(redirectTo)}&error=${encodeURIComponent(message)}&existing=1`
      : `/auth/signup?error=${encodeURIComponent(message)}&existing=1`;
    return redirect(url);
  }

  const userId = data.user?.id;
  if (userId) {
    // Tentative immédiate (fonctionne si aucune confirmation d'email
    // n'est requise). Si ça échoue silencieusement, le déclencheur en
    // base de données (ou ensureProfile() à la connexion) rattrape ça.
    await supabase.from("profiles").insert({
      id: userId,
      full_name: fullName,
      role,
      phone,
      city,
      country,
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone,
      // Seuls les professionnels passent par une validation manuelle,
      // sauf via un lien d'invitation (déjà vérifié par Rose en direct).
      approval_status: role === "artisan" && !invite ? "pending" : "approved",
    });

    if (role === "artisan") {
      await supabase.from("artisan_profiles").insert({
        id: userId,
        trade: trade || "Non spécifié",
        bio,
        years_experience: yearsExperience ? Number(yearsExperience) : 0,
        pricing_info: pricingInfo,
        mobility_scope: mobilityScope || "selected",
        mobility_cities: mobilityScope === "selected" ? mobilityCities : [],
        services,
        mobile_money_operator: mobileMoneyOperator || null,
        mobile_money_number: mobileMoneyNumber || null,
        bank_name: bankName || null,
        bank_account_number: bankAccountNumber || null,
        recruited_by_technician_id: recruitedByTechnicianId,
      });
    }

    // Réservation immédiate du créneau d'entretien, si applicable et si
    // une session existe déjà. Filet de sécurité dans ensureProfile()
    // sinon (cas d'une confirmation d'email en attente). Jamais pour un
    // compte créé via une invitation (pas d'entretien dans ce cas).
    if (interviewSlotId && !invite) {
      const { error: bookingError } = await supabase.from("interview_bookings").insert({
        applicant_id: userId,
        slot_id: interviewSlotId,
      });
      if (!bookingError) {
        await supabase.from("interview_slots").update({ is_booked: true }).eq("id", interviewSlotId);
      }
    }

    if (invite) {
      const admin = createAdminClient();
      await admin
        .from("artisan_invites")
        .update({ used_at: new Date().toISOString(), user_id: userId })
        .eq("id", invite.id);
    }
  }

  // Si le compte est déjà confirmé (invitation, ou téléphone/adresse
  // @tc-immo.local auto-confirmés), signUp() renvoie directement une
  // session : la personne est donc déjà connectée, inutile de repasser
  // par une page intermédiaire et un second clic sur "Se connecter" —
  // direction sa propre page tout de suite. Sinon (vraie confirmation
  // d'email en attente), on garde la page d'explication.
  if (data.session) {
    redirect(redirectTo || "/dashboard");
  }

  const confirmParams = new URLSearchParams();
  if (role) confirmParams.set("role", role);
  if (redirectTo) confirmParams.set("redirect", redirectTo);
  confirmParams.set("viaEmail", phone ? "0" : "1");
  const confirmUrl = `/auth/confirm-email${confirmParams.toString() ? `?${confirmParams.toString()}` : ""}`;
  redirect(confirmUrl);
}

export async function login(formData) {
  const supabase = createClient();

  const identifier = formData.get("identifier"); // email OU numéro de téléphone
  const password = formData.get("password");
  const redirectTo = formData.get("redirect"); // page à retrouver après connexion

  const { email } = toAuthIdentity(identifier);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const errorUrl = redirectTo
      ? `/auth/login?redirect=${encodeURIComponent(redirectTo)}&error=${encodeURIComponent(error.message)}`
      : `/auth/login?error=${encodeURIComponent(error.message)}`;
    return redirect(errorUrl);
  }

  // Rattrapage : si le profil n'existe pas encore (cas de la confirmation
  // d'email qui a retardé sa création), on le crée maintenant.
  await ensureProfile(supabase, data.user);

  // Renvoie la personne exactement là où elle voulait aller
  // (ex: reprendre la prise de RDV sur la fiche d'un artisan).
  redirect(redirectTo || "/dashboard");
}

export async function logout() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// Demande de réinitialisation de mot de passe. Fonctionne uniquement
// pour les comptes créés avec un vrai email (Supabase a besoin d'une
// vraie boîte mail pour envoyer le lien) — pas pour les comptes créés
// par numéro de téléphone, tant que les SMS ne sont pas en place.
export async function requestPasswordReset(formData) {
  const supabase = createClient();
  const identifier = formData.get("identifier");
  const { email, phone } = toAuthIdentity(identifier);

  if (phone) {
    redirect("/auth/forgot-password?phone=1");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://www.tcholding-immo.com"}/auth/reset-password`,
  });

  // Toujours répondre "envoyé", même en cas d'erreur, pour ne pas
  // révéler si un email existe ou non dans la base (sécurité).
  if (error) {
    console.error("Erreur reset password:", error);
  }

  redirect("/auth/forgot-password?sent=1");
}
