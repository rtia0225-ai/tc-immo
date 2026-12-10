import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { updatePersonalInfo, updateProfessionalNumbers } from "../profile/actions";
import { uploadIdDocument, uploadProfessionalOrderDocument, uploadInsuranceDocument } from "@/lib/idDocumentActions";
import { CI_CITIES, ID_DOCUMENT_TYPES, SENSITIVE_PROFILE_DATA_DISABLED, EMERGENCY_CONTACT_TRADES } from "@/lib/constants";
import ShareLocationButton from "@/components/ShareLocationButton";
import FileInputButton from "@/components/FileInputButton";
import DirectDocumentUploadForm from "@/components/DirectDocumentUploadForm";
import CitySelect from "@/components/CitySelect";
import PaymentMethodFields from "@/components/PaymentMethodFields";
import TestAccountNotice from "@/components/TestAccountNotice";

// "Mes infos" : les informations personnelles et privées de l'artisan
// (identité, coordonnées, pièce d'identité, moyen de paiement), jamais
// visibles par un client. Distinct de "Mon profil"
// (/dashboard/profile), qui est la vitrine publique vue par le client.
// Cf. consigne Rose du 2026-11-25.
export default async function PersonalInfoPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Les clients ont déjà leur propre page "Mes infos" sur /dashboard/profile.
  if (profile?.role !== "artisan") {
    redirect("/dashboard/profile");
  }

  const { data: artisan } = await supabase
    .from("artisan_profiles")
    .select(
      "trade, mobile_money_operator, mobile_money_number, professional_order_number, professional_order_document_url, insurance_document_url, ncc_number, rccm_number, bank_name, bank_account_number"
    )
    .eq("id", user.id)
    .single();

  // URL temporaire (1h) pour afficher la pièce d'identité déjà envoyée —
  // le bucket est privé, jamais d'URL publique permanente.
  let idDocumentSignedUrl = null;
  if (profile?.id_document_url) {
    const { data } = await supabase.storage
      .from("id-documents")
      .createSignedUrl(profile.id_document_url, 3600);
    idDocumentSignedUrl = data?.signedUrl || null;
  }

  // Seuls les chefs de chantier (sur le terrain) ont besoin de donner le
  // contact d'un proche ; pas les architectes ni les ingénieurs. Même
  // règle qu'à l'inscription (components/ArtisanRegistrationExtras.jsx).
  const needsEmergencyContact = EMERGENCY_CONTACT_TRADES.includes(artisan?.trade);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Mes infos</h1>
        <Link href="/dashboard/profile" className="text-sm font-medium text-brand hover:underline">
          Voir mon profil →
        </Link>
      </div>
      {searchParams?.success && (
        <p className="mt-4 rounded-lg bg-forest-light p-3 text-sm text-forest">Enregistré.</p>
      )}
      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      {/* Pièce d'identité, en dehors du formulaire principal (upload indépendant) */}
      <section className="mt-6">
        <h2 className="font-heading text-lg font-bold text-brand">Pièce d'identité</h2>
        {profile?.is_test_bot && <TestAccountNotice />}
        {idDocumentSignedUrl && (
          <p className="mt-2 text-sm text-forest">
            ✓ Document déjà envoyé{profile?.id_document_type ? ` (${profile.id_document_type}${profile.id_document_number ? ` n° ${profile.id_document_number}` : ""})` : ""} ,{" "}
            <a href={idDocumentSignedUrl} target="_blank" rel="noreferrer" className="underline">
              voir le fichier
            </a>
          </p>
        )}
        <DirectDocumentUploadForm
          finalizeAction={uploadIdDocument}
          fileFieldName="idDocument"
          pathSuffix="piece-identite"
          userId={user.id}
          returnTo="/dashboard/infos"
          blocked={SENSITIVE_PROFILE_DATA_DISABLED}
          submitLabel="Envoyer"
          submitClassName="shrink-0 rounded-lg bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-dark disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          <select
            name="documentType"
            required={!SENSITIVE_PROFILE_DATA_DISABLED}
            disabled={SENSITIVE_PROFILE_DATA_DISABLED}
            defaultValue=""
            className="rounded-lg border border-gray-300 p-2 text-sm disabled:bg-gray-100 disabled:text-gray-400"
          >
            <option value="" disabled>Type de pièce</option>
            {ID_DOCUMENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input
            name="documentNumber"
            required={!SENSITIVE_PROFILE_DATA_DISABLED}
            disabled={SENSITIVE_PROFILE_DATA_DISABLED}
            placeholder="Numéro de la pièce"
            className="rounded-lg border border-gray-300 p-2 text-sm disabled:bg-gray-100 disabled:text-gray-400"
          />
          <FileInputButton
            name="idDocument"
            accept="image/*,.pdf"
            required={!SENSITIVE_PROFILE_DATA_DISABLED}
            disabled={SENSITIVE_PROFILE_DATA_DISABLED}
            label="Choisir un fichier"
            compress
          />
        </DirectDocumentUploadForm>
      </section>

      {/* Autres documents professionnels : attestation d'inscription à
          l'Ordre pour un architecte (seul métier à en avoir un en Côte
          d'Ivoire), diplôme/justificatif de qualification pour les
          autres métiers (ingénieur, etc.) — cf. consigne Rose du
          2026-12-04. Mêmes champs que la pièce d'identité, envoi bloqué
          tant que ce n'est pas encore disponible. */}
      <section className="mt-6">
        <h2 className="font-heading text-lg font-bold text-brand">Autres documents professionnels</h2>

        <div className="mt-3">
          <p className="text-sm font-medium">
            {artisan?.trade === "Architecture"
              ? "Attestation d'inscription à l'Ordre des Architectes"
              : "Diplôme ou justificatif de qualification professionnelle"}
          </p>
          {artisan?.professional_order_document_url && (
            <p className="mt-1 text-sm text-forest">✓ Document déjà envoyé</p>
          )}
          <DirectDocumentUploadForm
            finalizeAction={uploadProfessionalOrderDocument}
            fileFieldName="professionalOrderDocument"
            pathSuffix="attestation-ordre"
            userId={user.id}
            returnTo="/dashboard/infos"
            blocked={SENSITIVE_PROFILE_DATA_DISABLED}
            submitLabel="Envoyer"
            submitClassName="shrink-0 rounded-lg bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-dark disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <FileInputButton
              name="professionalOrderDocument"
              accept="image/*,.pdf"
              required={!SENSITIVE_PROFILE_DATA_DISABLED}
              disabled={SENSITIVE_PROFILE_DATA_DISABLED}
              label="Choisir un fichier"
              compress
            />
          </DirectDocumentUploadForm>
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium">Assurance responsabilité civile professionnelle</p>
          {artisan?.insurance_document_url && (
            <p className="mt-1 text-sm text-forest">✓ Document déjà envoyé</p>
          )}
          <DirectDocumentUploadForm
            finalizeAction={uploadInsuranceDocument}
            fileFieldName="insuranceDocument"
            pathSuffix="assurance"
            userId={user.id}
            returnTo="/dashboard/infos"
            blocked={SENSITIVE_PROFILE_DATA_DISABLED}
            submitLabel="Envoyer"
            submitClassName="shrink-0 rounded-lg bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-dark disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <FileInputButton
              name="insuranceDocument"
              accept="image/*,.pdf"
              required={!SENSITIVE_PROFILE_DATA_DISABLED}
              disabled={SENSITIVE_PROFILE_DATA_DISABLED}
              label="Choisir un fichier"
              compress
            />
          </DirectDocumentUploadForm>
        </div>

        <form action={updateProfessionalNumbers} className="mt-5 grid gap-3 sm:grid-cols-3">
          <input type="hidden" name="returnTo" value="/dashboard/infos" />
          <div>
            <label className="mb-1 block text-sm font-medium">
              {artisan?.trade === "Architecture" ? "N° d'inscription à l'Ordre des Architectes" : "N° de diplôme / qualification"}
            </label>
            <input
              name="professionalOrderNumber"
              defaultValue={artisan?.professional_order_number || ""}
              className="w-full rounded-lg border border-gray-300 p-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">NCC</label>
            <input
              name="nccNumber"
              defaultValue={artisan?.ncc_number || ""}
              disabled={SENSITIVE_PROFILE_DATA_DISABLED}
              className="w-full rounded-lg border border-gray-300 p-2 text-sm disabled:bg-gray-100 disabled:text-gray-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">RCCM</label>
            <input
              name="rccmNumber"
              defaultValue={artisan?.rccm_number || ""}
              disabled={SENSITIVE_PROFILE_DATA_DISABLED}
              className="w-full rounded-lg border border-gray-300 p-2 text-sm disabled:bg-gray-100 disabled:text-gray-400"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-3 mt-1 w-fit rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Enregistrer
          </button>
        </form>
      </section>

      <form action={updatePersonalInfo} className="mt-8 flex flex-col gap-4">
        <h2 className="font-heading text-lg font-bold text-brand">Informations personnelles</h2>

        <div>
          <label className="mb-1 block text-sm font-medium">Nom complet</label>
          <input
            name="fullName"
            defaultValue={profile?.full_name || ""}
            required
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Téléphone (privé)</label>
          <input
            name="phone"
            defaultValue={profile?.phone || ""}
            required
            placeholder="ex: +225 07 00 00 00 00"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>

        {needsEmergencyContact && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Contact d'un proche (privé)</label>
              <input
                name="emergencyContactName"
                defaultValue={profile?.emergency_contact_name || ""}
                required
                placeholder="Nom complet"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Téléphone du proche (privé)</label>
              <input
                name="emergencyContactPhone"
                defaultValue={profile?.emergency_contact_phone || ""}
                required
                placeholder="Téléphone"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Ville de base</label>
          <CitySelect cities={CI_CITIES} name="city" defaultValue={profile?.city || ""} required />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Comment recevoir vos paiements</label>
          {profile?.is_test_bot && <TestAccountNotice />}
          <PaymentMethodFields
            defaultOperator={artisan?.mobile_money_operator || ""}
            defaultNumber={artisan?.mobile_money_number || ""}
            defaultBankName={artisan?.bank_name || ""}
            defaultBankAccountNumber={artisan?.bank_account_number || ""}
            bankFieldsDisabled={SENSITIVE_PROFILE_DATA_DISABLED}
            required
          />
        </div>

        <div className="border-t border-gray-100 pt-4">
          <label className="mb-2 block text-sm font-medium">Adresse (privée)</label>
          <input
            name="homeAddressText"
            defaultValue={profile?.home_address_text || ""}
            placeholder="Votre adresse"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
          <ShareLocationButton
            latitude={profile?.home_latitude}
            longitude={profile?.home_longitude}
            capturedAt={profile?.home_location_captured_at}
          />
        </div>

        <button
          type="submit"
          className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark"
        >
          Enregistrer mes infos
        </button>
      </form>
    </div>
  );
}
