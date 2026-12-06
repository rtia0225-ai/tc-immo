"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SENSITIVE_PROFILE_DATA_DISABLED } from "@/lib/constants";

// Ces trois actions ne reçoivent plus le fichier lui-même : il est envoyé
// directement du navigateur vers le stockage par DirectDocumentUploadForm
// (components/DirectDocumentUploadForm.jsx), pour un envoi rapide (un seul
// trajet au lieu de deux) — cf. demande de Rose du 2026-12-06. Ici, on ne
// reçoit que le chemin où le fichier a déjà été déposé, et on l'enregistre
// sur le profil.

export async function uploadIdDocument(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const returnToEarly = formData.get("returnTo") || "/dashboard";

  // Un compte client "testeur" (cf. /admin/testers) doit pouvoir dérouler
  // tout le parcours normal, y compris démarrer un projet, sans se heurter
  // au gel temporaire des données sensibles — cf. demande de Rose du
  // 2026-12-06 : ce gel reste appliqué à tout le monde d'autre.
  const { data: callerProfile } = await supabase.from("profiles").select("is_tester").eq("id", user.id).single();
  const isTester = !!callerProfile?.is_tester;

  if (SENSITIVE_PROFILE_DATA_DISABLED && !isTester) {
    redirect(
      `${returnToEarly}${returnToEarly.includes("?") ? "&" : "?"}error=${encodeURIComponent(
        "Pas encore disponible, ce sera possible bientôt."
      )}`
    );
  }

  const documentType = formData.get("documentType");
  const documentNumber = formData.get("documentNumber");
  const documentUrl = formData.get("documentUrl");
  const returnTo = formData.get("returnTo") || "/dashboard";

  if (!documentType) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Choisis+un+type+de+pièce`);
  }
  if (!documentNumber?.trim()) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Renseigne+le+numéro+de+la+pièce`);
  }
  if (!documentUrl) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Aucun+fichier+sélectionné`);
  }

  // Le bucket est privé : on stocke le chemin, pas une URL publique.
  // Une URL signée temporaire est générée au moment de l'affichage.
  await supabase
    .from("profiles")
    .update({
      id_document_type: documentType,
      id_document_number: documentNumber.trim(),
      id_document_url: documentUrl,
      id_document_uploaded_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  redirect(returnTo);
}

// Attestation d'inscription à l'Ordre / qualification professionnelle
// (contrat architecte, article 3). Même logique temporaire que la pièce
// d'identité : le champ reste visible, mais l'envoi est bloqué le temps
// des procédures de vérification de Rose (cf. SENSITIVE_PROFILE_DATA_DISABLED).
export async function uploadProfessionalOrderDocument(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const returnToEarly = formData.get("returnTo") || "/dashboard";
  const { data: callerProfile } = await supabase.from("profiles").select("is_tester").eq("id", user.id).single();
  const isTester = !!callerProfile?.is_tester;

  if (SENSITIVE_PROFILE_DATA_DISABLED && !isTester) {
    redirect(
      `${returnToEarly}${returnToEarly.includes("?") ? "&" : "?"}error=${encodeURIComponent(
        "Pas encore disponible, ce sera possible bientôt."
      )}`
    );
  }

  const documentUrl = formData.get("documentUrl");
  const returnTo = formData.get("returnTo") || "/dashboard";

  if (!documentUrl) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Aucun+fichier+sélectionné`);
  }

  await supabase
    .from("artisan_profiles")
    .update({
      professional_order_document_url: documentUrl,
      professional_order_uploaded_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  redirect(returnTo);
}

// Assurance responsabilité civile professionnelle (contrat architecte,
// article 7) : exigée avant le démarrage d'une mission, pas à
// l'inscription, mais même blocage temporaire que la pièce d'identité en
// attendant les procédures de Rose (aucun projet ne peut de toute façon
// démarrer avant l'ouverture réelle de la plateforme).
export async function uploadInsuranceDocument(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const returnToEarly = formData.get("returnTo") || "/dashboard";
  const { data: callerProfile } = await supabase.from("profiles").select("is_tester").eq("id", user.id).single();
  const isTester = !!callerProfile?.is_tester;

  if (SENSITIVE_PROFILE_DATA_DISABLED && !isTester) {
    redirect(
      `${returnToEarly}${returnToEarly.includes("?") ? "&" : "?"}error=${encodeURIComponent(
        "Pas encore disponible, ce sera possible bientôt."
      )}`
    );
  }

  const documentUrl = formData.get("documentUrl");
  const returnTo = formData.get("returnTo") || "/dashboard";

  if (!documentUrl) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Aucun+fichier+sélectionné`);
  }

  await supabase
    .from("artisan_profiles")
    .update({
      insurance_document_url: documentUrl,
      insurance_uploaded_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  redirect(returnTo);
}
