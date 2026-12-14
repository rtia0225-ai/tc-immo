"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { containsPhoneNumber, containsEmailAddress, containsExternalPlatformMention } from "@/lib/phoneFilter";
import { MAX_REALISATION_PHOTOS } from "@/lib/constants";
import { SENSITIVE_PROFILE_DATA_DISABLED } from "@/lib/constants";
import { computeProfileCompletionPoints, meetsMinimumRequirements, countWords, minBioWordsForTrade } from "@/lib/profileCompletion";

// Recalcule et enregistre les points de complétion (lib/profileCompletion.js)
// après toute modification touchant la photo de profil, la description ou
// les photos de réalisations. Centralisé ici pour rester cohérent entre
// les quatre actions qui peuvent faire bouger ces points.
async function recomputeCompletionPoints(supabase, artisanId) {
  const [{ data: artisanRow }, { data: profileRow }, { count: photoCount }] = await Promise.all([
    supabase.from("artisan_profiles").select("bio").eq("id", artisanId).maybeSingle(),
    supabase.from("profiles").select("avatar_url").eq("id", artisanId).maybeSingle(),
    supabase.from("artisan_photos").select("id", { count: "exact", head: true }).eq("artisan_id", artisanId),
  ]);

  // uploadAvatar est partagée avec les clients (pas de ligne artisan_profiles) :
  // rien à recalculer dans ce cas.
  if (!artisanRow) return;

  const stats = {
    hasAvatar: Boolean(profileRow?.avatar_url),
    bioWordCount: countWords(artisanRow?.bio),
    photoCount: photoCount || 0,
  };

  await supabase
    .from("artisan_profiles")
    .update({
      profile_completion_points: computeProfileCompletionPoints(stats),
      profile_requirements_met: meetsMinimumRequirements(stats),
    })
    .eq("id", artisanId);
}

// Enregistre la position GPS capturée une seule fois (comme un partage de
// position WhatsApp), devient l'adresse fixe de l'artisan. Appelée
// directement depuis le bouton "Partager ma position", pas via un
// formulaire classique. Donnée non sensible (c'est une adresse) : jamais
// bloquée, contrairement à la pièce d'identité.
export async function saveHomeLocation(latitude, longitude) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non connecté" };

  const { error } = await supabase
    .from("profiles")
    .update({
      home_latitude: latitude,
      home_longitude: longitude,
      home_location_captured_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/infos");
  return { success: true };
}

// N° d'inscription à l'Ordre (identifiant professionnel personnel) vs
// NCC/RCCM (données d'entreprise, cf. consigne Rose du 2026-12-04 : "les
// données d'entreprise font partie des données sensibles") : seul le
// premier s'enregistre tant que les procédures de Rose ne sont pas
// terminées ; NCC/RCCM restent saisissables (le champ reste disponible)
// mais ne sont pas sauvegardés.
export async function updateProfessionalNumbers(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const professionalOrderNumber = formData.get("professionalOrderNumber");
  const nccNumber = formData.get("nccNumber");
  const rccmNumber = formData.get("rccmNumber");
  const returnTo = formData.get("returnTo") || "/dashboard/infos";

  const update = { professional_order_number: professionalOrderNumber?.trim() || null };
  if (!SENSITIVE_PROFILE_DATA_DISABLED) {
    update.ncc_number = nccNumber?.trim() || null;
    update.rccm_number = rccmNumber?.trim() || null;
  }

  const { error } = await supabase
    .from("artisan_profiles")
    .update(update)
    .eq("id", user.id);

  if (error) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent(error.message)}`);
  }

  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}success=1`);
}

// Met à jour uniquement les informations personnelles et privées de
// l'artisan (jamais visibles par le client) : identité, coordonnées,
// moyen de paiement. Distinct du profil public ("Mon profil"), que le
// client voit. Cf. consigne Rose du 2026-11-25 : "mes infos" et "mon
// profil" doivent être deux espaces séparés.
export async function updatePersonalInfo(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const fullName = formData.get("fullName");
  const phone = formData.get("phone");
  const emergencyContactName = formData.get("emergencyContactName");
  const emergencyContactPhone = formData.get("emergencyContactPhone");
  const city = formData.get("city");
  const mobileMoneyOperator = formData.get("mobileMoneyOperator");
  const mobileMoneyNumber = formData.get("mobileMoneyNumber");
  const bankName = formData.get("bankName");
  const bankAccountNumber = formData.get("bankAccountNumber");
  const homeAddressText = formData.get("homeAddressText");
  const isBankMethod = mobileMoneyOperator === "Compte bancaire";

  const { data: updatedPersonal, error: personalError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone,
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone,
      city,
      home_address_text: homeAddressText?.trim() || null,
    })
    .eq("id", user.id)
    .select("id");

  if (personalError || !updatedPersonal || updatedPersonal.length === 0) {
    redirect(`/dashboard/infos?error=${encodeURIComponent("Vos informations personnelles n'ont pas pu être enregistrées (" + (personalError?.message || "mise à jour refusée") + ")")}`);
  }

  // Le compte bancaire est une donnée sensible (cf. consigne Rose du
  // 2026-12-04) : le choix du moyen de paiement est toujours enregistré,
  // mais tant que les procédures ne sont pas terminées, les références
  // bancaires elles-mêmes ne le sont pas (restent vides en base).
  const moneyUpdate = {
    mobile_money_operator: mobileMoneyOperator || null,
    mobile_money_number: isBankMethod ? null : mobileMoneyNumber || null,
  };
  if (isBankMethod && !SENSITIVE_PROFILE_DATA_DISABLED) {
    moneyUpdate.bank_name = bankName?.trim() || null;
    moneyUpdate.bank_account_number = bankAccountNumber?.trim() || null;
  }

  const { data: updatedMoney, error: moneyError } = await supabase
    .from("artisan_profiles")
    .update(moneyUpdate)
    .eq("id", user.id)
    .select("id");

  if (moneyError || !updatedMoney || updatedMoney.length === 0) {
    redirect(`/dashboard/infos?error=${encodeURIComponent("Votre moyen de paiement n'a pas pu être enregistré (" + (moneyError?.message || "mise à jour refusée") + ")")}`);
  }

  redirect("/dashboard/infos?success=1");
}

// Met à jour uniquement le profil professionnel public de l'artisan — ce
// que le client voit ("Mon profil"). Les informations personnelles sont
// gérées séparément par updatePersonalInfo, sur /dashboard/infos.
export async function updateArtisanProfile(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const trade = formData.get("trade");
  const services = formData.getAll("services"); // plusieurs cases cochées
  const bio = formData.get("bio");
  const yearsExperience = formData.get("yearsExperience");
  const mobilityScope = formData.get("mobilityScope"); // 'all' ou 'selected'
  const mobilityCities = formData.getAll("mobilityCities");
  // Honoraires de consultation (Architecte/Ingénieur uniquement) : champ
  // absent du formulaire pour les autres métiers, donc null dans ce cas.
  const consultationFeeType = formData.get("consultationFeeType");
  const consultationFeeRaw = formData.get("consultationFee");
  const consultationFee =
    consultationFeeType === "paid" && consultationFeeRaw ? Number(consultationFeeRaw) : null;

  // Ce que le client peut lire (description) ne doit jamais contenir de
  // numéro de téléphone, même règle que la messagerie.
  if (containsPhoneNumber(bio)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "Votre description contient un numéro de téléphone. Retirez-le : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }
  if (containsEmailAddress(bio)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "Votre description contient une adresse e-mail. Retirez-la : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }
  if (containsExternalPlatformMention(bio)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "Votre description mentionne un réseau social, une appli externe, ou le nom d'une entreprise/cabinet. Retirez cette mention : les échanges doivent rester sur la plateforme."
      )}`
    );
  }

  // Description minimale obligatoire (demande de Rose du 10/12/2026) :
  // pas de description vide, trop courte ou qui ne dit rien. Minimum
  // calé sur le nombre de mots de l'exemple affiché pour le métier
  // choisi, pas un chiffre fixe (demande de Rose du 14/12/2026).
  const requiredBioWords = minBioWordsForTrade(trade);
  if (countWords(bio) < requiredBioWords) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        `Votre description est trop courte (au moins ${requiredBioWords} mots) : décrivez votre expérience et ce qui vous distingue, comme dans l'exemple affiché.`
      )}`
    );
  }

  const { data: updatedTrade, error: tradeError } = await supabase
    .from("artisan_profiles")
    .update({
      trade,
      services,
      bio,
      years_experience: yearsExperience ? Number(yearsExperience) : 0,
      mobility_scope: mobilityScope,
      mobility_cities: mobilityScope === "selected" ? mobilityCities : [],
      consultation_fee: consultationFee,
    })
    .eq("id", user.id)
    .select("id");

  if (tradeError || !updatedTrade || updatedTrade.length === 0) {
    redirect(`/dashboard/profile?error=${encodeURIComponent("Votre profil professionnel n'a pas pu être enregistré (" + (tradeError?.message || "mise à jour refusée") + ")")}`);
  }

  await recomputeCompletionPoints(supabase, user.id);

  redirect("/dashboard/profile?success=1");
}

// Photo de profil : upload direct depuis l'appareil (téléphone/ordinateur),
// stockée dans le bucket "avatars", un seul fichier par personne (remplacé
// à chaque nouvel envoi).
export async function uploadAvatar(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Le fichier est déjà envoyé directement du navigateur vers le stockage
  // par DirectUploadForm (un seul trajet, pas de double passage par le
  // serveur) : on ne reçoit plus ici que le chemin où il a atterri.
  const path = formData.get("documentUrl");
  if (!path) {
    redirect("/dashboard/profile?error=Aucune+photo+sélectionnée");
  }

  const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(path);

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrlData.publicUrl })
    .eq("id", user.id)
    .select("id");

  // Un .update() bloqué par une règle de sécurité ne renvoie pas toujours
  // une erreur explicite côté Supabase, juste 0 ligne modifiée : sans ce
  // contrôle, on afficherait "succès" alors que rien n'a changé.
  if (updateError || !updated || updated.length === 0) {
    redirect(`/dashboard/profile?error=${encodeURIComponent("La photo n'a pas pu être enregistrée sur votre profil (" + (updateError?.message || "mise à jour refusée") + ")")}`);
  }

  await recomputeCompletionPoints(supabase, user.id);

  redirect("/dashboard/profile?success=1");
}

// Photo de réalisation : upload direct depuis l'appareil, stockée dans le
// bucket "artisan-photos". Chaque photo est indépendante (pas de remplacement).
// Limite : 5 photos maximum par artisan, imposée ici côté serveur.
export async function addArtisanPhoto(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Idem : les fichiers sont déjà dans le bucket "artisan-photos", envoyés
  // directement par le navigateur (DirectUploadForm). On ne reçoit que
  // leur chemin + type mime, jamais leurs octets.
  let uploads = [];
  try {
    uploads = JSON.parse(formData.get("documentUrls") || "[]");
  } catch {
    uploads = [];
  }
  uploads = uploads.filter((u) => u && u.path);
  const caption = formData.get("caption");

  if (containsPhoneNumber(caption)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "La légende contient un numéro de téléphone. Retire-le : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }
  if (containsEmailAddress(caption)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "La légende contient une adresse e-mail. Retire-la : les échanges de coordonnées ne sont pas autorisés sur la plateforme."
      )}`
    );
  }
  if (containsExternalPlatformMention(caption)) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        "La légende mentionne un réseau social, une appli externe, ou le nom d'une entreprise/cabinet. Retire cette mention : les échanges doivent rester sur la plateforme."
      )}`
    );
  }

  if (uploads.length === 0) {
    redirect("/dashboard/profile?error=Aucune+photo+sélectionnée");
  }

  const { count: existingCount } = await supabase
    .from("artisan_photos")
    .select("id", { count: "exact", head: true })
    .eq("artisan_id", user.id);

  const remainingSlots = MAX_REALISATION_PHOTOS - (existingCount || 0);

  if (remainingSlots <= 0) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        `Tu as déjà ${MAX_REALISATION_PHOTOS} photos (le maximum). Supprime-en une pour en ajouter une nouvelle.`
      )}`
    );
  }

  const toKeep = uploads.slice(0, remainingSlots);
  const skipped = uploads.length - toKeep.length;

  await Promise.all(
    toKeep.map(async (u) => {
      const { data: publicUrlData } = supabase.storage.from("artisan-photos").getPublicUrl(u.path);
      await supabase.from("artisan_photos").insert({
        artisan_id: user.id,
        photo_url: publicUrlData.publicUrl,
        caption: caption?.trim() || null,
        media_type: u.type?.startsWith("video/") ? "video" : "image",
      });
    })
  );

  await recomputeCompletionPoints(supabase, user.id);

  if (skipped > 0) {
    redirect(
      `/dashboard/profile?error=${encodeURIComponent(
        `${skipped} photo(s) non ajoutée(s) : maximum ${MAX_REALISATION_PHOTOS} atteint.`
      )}`
    );
  }

  redirect("/dashboard/profile?success=1");
}

export async function deleteArtisanPhoto(formData) {
  const supabase = createClient();
  const photoId = formData.get("photoId");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("artisan_photos")
    .delete()
    .eq("id", photoId)
    .eq("artisan_id", user.id);

  await recomputeCompletionPoints(supabase, user.id);

  redirect("/dashboard/profile?success=1");
}

// Le client met à jour ses propres informations (nom, téléphone, pays,
// ville). Formulaire volontairement plus simple que celui de l'artisan.
export async function updateClientProfile(formData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const fullName = formData.get("fullName");
  const phone = formData.get("phone");
  const country = formData.get("country");
  const city = formData.get("city");

  const { data: updatedClient, error: clientError } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone, country, city })
    .eq("id", user.id)
    .select("id");

  if (clientError || !updatedClient || updatedClient.length === 0) {
    redirect(`/dashboard/profile?error=${encodeURIComponent("Vos informations n'ont pas pu être enregistrées (" + (clientError?.message || "mise à jour refusée") + ")")}`);
  }

  redirect("/dashboard/profile?success=1");
}
