"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { PROVIDER_CONTRACTS } from "@/lib/providerContracts";
import { buildProviderContractPdfBuffer } from "@/lib/providerContractPdf";
import { sendEmail } from "@/lib/email";
import { redirect } from "next/navigation";

const ADMIN_EMAIL = "contact@tcholding-immo.com";

// Signature du contrat de partenariat professionnel / plateforme, avant
// même que le professionnel n'ait de compte — cf. demande de Rose du
// 2026-12-06 : le lien d'invitation mène d'abord sur ce contrat, et ce
// n'est qu'une fois signé que la personne est envoyée vers la création de
// son espace. Comme il n'y a pas encore de session utilisateur à ce
// stade, tout passe par le client admin (service role), jamais par les
// règles RLS classiques.
export async function signProviderContract(formData) {
  const token = formData.get("token");
  const trade = formData.get("trade");
  const fullName = formData.get("fullName")?.trim();
  const email = formData.get("email")?.trim();
  const approved = formData.get("approved") === "on";
  const signature = formData.get("signature");

  const backTo = `/invite/${token}/contract`;

  if (!PROVIDER_CONTRACTS[trade]) {
    redirect(`${backTo}?error=${encodeURIComponent("Métier non reconnu pour ce lien.")}`);
  }
  if (!fullName) {
    redirect(`${backTo}?error=${encodeURIComponent("Merci d'indiquer votre nom complet.")}`);
  }
  if (!email) {
    redirect(`${backTo}?error=${encodeURIComponent("Merci d'indiquer votre e-mail, pour recevoir votre copie du contrat.")}`);
  }
  if (!approved) {
    redirect(`${backTo}?error=${encodeURIComponent("Merci de confirmer avoir lu et accepté les termes du contrat.")}`);
  }
  if (!signature || typeof signature === "string") {
    redirect(`${backTo}?error=${encodeURIComponent("Merci de tracer votre signature avant de valider.")}`);
  }

  const admin = createAdminClient();

  const { data: invite } = await admin
    .from("artisan_invites")
    .select("id, trade, used_at")
    .eq("token", token)
    .maybeSingle();

  if (!invite) {
    redirect(`${backTo}?error=${encodeURIComponent("Ce lien d'invitation n'existe pas ou a expiré.")}`);
  }

  // Déjà signé : pas d'erreur, on renvoie simplement vers la suite du
  // parcours plutôt que de bloquer la personne qui clique une seconde fois.
  const { data: existingSignature } = await admin
    .from("provider_contract_signatures")
    .select("id")
    .eq("invite_id", invite.id)
    .maybeSingle();

  if (existingSignature) {
    redirect(`/auth/signup?role=artisan&invite=${token}`);
  }

  const path = `${token}/signature-${Date.now()}.png`;
  const buffer = Buffer.from(await signature.arrayBuffer());
  const { error: uploadError } = await admin.storage
    .from("provider-contract-signatures")
    .upload(path, buffer, { contentType: "image/png" });

  if (uploadError) {
    redirect(`${backTo}?error=${encodeURIComponent("La signature n'a pas pu être enregistrée, merci de réessayer.")}`);
  }

  const signedAt = new Date().toISOString();

  const { error: insertError } = await admin.from("provider_contract_signatures").insert({
    invite_id: invite.id,
    trade,
    full_name: fullName,
    email,
    signature_image_url: path,
    signed_at: signedAt,
  });

  if (insertError) {
    redirect(`${backTo}?error=${encodeURIComponent("La signature n'a pas pu être enregistrée, merci de réessayer.")}`);
  }

  // L'envoi des copies par e-mail se fait ici, avant la redirection.
  // unstable_after() n'existe pas dans cette version/cet environnement
  // Next.js (confirmé en production : "unstable_after is not a function"),
  // ce qui faisait planter toute tentative de signature — corrigé le
  // 08/12/2026.
  //
  // Copie en pièce jointe PDF (et non en texte brut dans le corps du
  // mail) — demande de Rose du 10/12/2026 : "c'est pas le contrat en
  // texte, c'est une copie PDF". Même mise en forme que le contrat
  // affiché sur le site (lib/providerContractPdf.js, calé sur
  // components/ContractDocument.jsx).
  const { data: signatureBlob } = await admin.storage
    .from("provider-contract-signatures")
    .download(path);
  const signatureImageBuffer = signatureBlob ? Buffer.from(await signatureBlob.arrayBuffer()) : null;

  const pdfBuffer = await buildProviderContractPdfBuffer({
    trade,
    fullName,
    signedAt,
    signatureImageBuffer,
  });
  const pdfAttachment = {
    filename: `Contrat-${PROVIDER_CONTRACTS[trade].label.replace(/^l[e']\s*/i, "").replace(/\s+/g, "-")}-TCHolding-Immo.pdf`,
    content: pdfBuffer.toString("base64"),
  };

  await sendEmail({
    to: email,
    subject: `Votre copie du contrat de partenariat ${PROVIDER_CONTRACTS[trade].label} — TCHolding-Immo`,
    text: "Bonjour,\n\nVoici, en pièce jointe, votre copie signée du contrat de partenariat avec TCHolding-Immo.\n\nL'équipe TCHolding-Immo",
    attachments: [pdfAttachment],
  });
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `Contrat ${trade} signé par ${fullName}`,
    text: `Contrat signé par ${fullName} (${email}). Copie en pièce jointe.`,
    attachments: [pdfAttachment],
  });

  redirect(`/auth/signup?role=artisan&invite=${token}`);
}
