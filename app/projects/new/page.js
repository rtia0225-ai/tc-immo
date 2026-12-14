import { createProject } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { uploadIdDocument } from "@/lib/idDocumentActions";
import { ID_DOCUMENT_TYPES, SENSITIVE_PROFILE_DATA_DISABLED, PROJECT_PHASES, PROJECT_PHASE_LABELS } from "@/lib/constants";
import FileInputButton from "@/components/FileInputButton";
import DirectDocumentUploadForm from "@/components/DirectDocumentUploadForm";
import GpsCaptureButton from "@/components/GpsCaptureButton";
import SubmitButton from "@/components/SubmitButton";
import TestAccountNotice from "@/components/TestAccountNotice";
import NdaDocument from "@/components/NdaDocument";
import NdaSignForm from "@/components/NdaSignForm";
import { ndaParagraphs } from "@/lib/legalDocuments";
import { firstNameOnly } from "@/lib/displayName";

export default async function NewProjectPage({ searchParams }) {
  const artisanId = searchParams?.artisan;
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const currentPath = `/projects/new?artisan=${artisanId}`;
  if (!user) {
    redirect(`/auth/login?redirect=${encodeURIComponent(currentPath)}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id_document_url, role, is_admin, is_tester, full_name, phone")
    .eq("id", user.id)
    .single();

  // Seul un client peut démarrer un projet, sauf l'admin qui peut tester.
  if (profile?.role === "artisan" && !profile?.is_admin) {
    redirect("/dashboard");
  }
  const isAdmin = !!profile?.is_admin;

  const { data: artisan } = await supabase
    .from("artisan_profiles")
    .select("id, trade, currency, profiles ( full_name, is_test_bot )")
    .eq("id", artisanId)
    .single();

  // Un testeur n'a le feu vert que sur un professionnel de test — sur un
  // profil réel, il est traité exactement comme un vrai client (cf.
  // demande de Rose du 2026-12-06 : "s'il décide de partir sur des
  // profils autres, c'est censé lui dire non, c'est pas disponible").
  const testerCanActHere = !!profile?.is_tester && !!artisan?.profiles?.is_test_bot;

  // Ce blocage doit s'appliquer même si le testeur a déjà sa pièce
  // d'identité de test en place (donc même en sautant la vérification
  // ci-dessous) : un testeur qui vise un profil réel ne doit jamais
  // atteindre l'étape suivante, quel que soit l'état de son compte.
  if (profile?.is_tester && !isAdmin && !testerCanActHere && SENSITIVE_PROFILE_DATA_DISABLED) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="font-heading text-2xl font-bold">Bientôt disponible</h1>
        <p className="mt-3 text-sm text-gray-600">
          Le démarrage de projet sera bientôt disponible. Nous reviendrons vers vous dès que cette étape sera ouverte.
        </p>
      </div>
    );
  }

  // Pièce d'identité obligatoire avant de démarrer un projet, pas avant,
  // le client reste libre de naviguer/discuter sans la fournir.
  if (!profile?.id_document_url && !profile?.is_admin) {
    // Tant que l'envoi de documents reste gelé (procédures de vérification
    // de Rose en cours), inutile d'afficher un formulaire qui mènera de
    // toute façon à une erreur : on prévient simplement que l'étape arrive
    // bientôt — sauf pour un compte client "testeur" qui vise un
    // professionnel de test, qui doit pouvoir dérouler tout le parcours
    // normalement (cf. demande du 2026-12-06).
    if (SENSITIVE_PROFILE_DATA_DISABLED && !testerCanActHere) {
      return (
        <div className="mx-auto max-w-md px-4 py-12">
          <h1 className="font-heading text-2xl font-bold">Bientôt disponible</h1>
          <p className="mt-3 text-sm text-gray-600">
            Le démarrage de projet sera bientôt disponible. Nous reviendrons vers vous dès que cette étape sera ouverte.
          </p>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="font-heading text-2xl font-bold">Vérification d'identité requise</h1>
        <p className="mt-3 text-sm text-gray-600">
          Avant de démarrer un projet et d'engager un paiement séquestré, nous avons besoin d'une pièce d'identité de votre part. C'est une étape ponctuelle, à faire une seule fois.
        </p>

        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        {profile?.is_tester && <TestAccountNotice />}

        <DirectDocumentUploadForm
          finalizeAction={uploadIdDocument}
          fileFieldName="idDocument"
          pathSuffix="piece-identite"
          userId={user.id}
          returnTo={currentPath}
          submitLabel="Envoyer et continuer"
          submitClassName="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          <select
            name="documentType"
            required
            defaultValue=""
            className="w-full rounded-lg border border-gray-300 p-2 text-sm"
          >
            <option value="" disabled>Type de pièce</option>
            {ID_DOCUMENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input
            name="documentNumber"
            required
            placeholder="Numéro de la pièce"
            className="w-full rounded-lg border border-gray-300 p-2 text-sm"
          />
          <FileInputButton name="idDocument" accept="image/*,.pdf" required label="Choisir un fichier" compress />
        </DirectDocumentUploadForm>
      </div>
    );
  }

  // Compte testeur : avant de démarrer un projet, doit signer l'accord
  // de confidentialité (NDA), en plus des (faux) documents ci-dessus —
  // un seul par compte, cf. demande de Rose du 2026-12-06. C'est un
  // vrai enregistrement (nom complet + date posée par le serveur), pas
  // un document de test.
  if (profile?.is_tester && !profile?.is_admin) {
    const { data: ndaSignature } = await supabase
      .from("nda_signatures")
      .select("full_name, signed_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!ndaSignature) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-12">
          <h1 className="font-heading text-2xl font-bold">Accord de confidentialité</h1>
          <p className="mt-2 text-sm text-gray-600">
            En tant que testeur, merci de signer cet accord avant de démarrer un projet.
          </p>

          {searchParams?.error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
          )}

          <div className="mt-5">
            <NdaDocument
              paragraphs={ndaParagraphs(profile?.full_name || "le Participant", user.email || profile?.phone || "")}
            />
          </div>

          <NdaSignForm userId={user.id} defaultFullName={profile?.full_name || ""} returnTo={currentPath} />
        </div>
      );
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-heading text-2xl font-bold">Sécurisez vos travaux</h1>
      {artisan && (
        <p className="mt-1 text-sm text-gray-500">
          Contrat avec {isAdmin ? artisan.profiles?.full_name : firstNameOnly(artisan.profiles?.full_name)} ({artisan.trade})
        </p>
      )}

      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <form action={createProject} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="artisanId" value={artisanId} />
        <input type="hidden" name="currency" value={artisan?.currency || "XOF"} />

        <div>
          <label className="mb-1 block text-sm font-medium">Titre du projet</label>
          <input
            name="title"
            required
            placeholder="ex: Villa R+1, Cocody, Abidjan"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            name="description"
            rows={3}
            placeholder="Ce que vous souhaitez, ce qui a été discuté avec le professionnel"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>

        {artisan?.trade === "Chef de chantier" && (
          <div>
            <label className="mb-1 block text-sm font-medium">Phase du chantier</label>
            <select name="phase" defaultValue="gros_oeuvre" className="w-full rounded-lg border border-gray-300 p-2 text-sm">
              {PROJECT_PHASES.map((p) => (
                <option key={p} value={p}>{PROJECT_PHASE_LABELS[p]}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Par défaut le gros œuvre. Choisissez second œuvre ou finitions si c'est tout ce dont vous avez besoin avec ce professionnel.
            </p>
          </div>
        )}

        <div className="border-t border-gray-100 pt-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
            Le terrain (obligatoire)
          </p>

          <div className="flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Localisation / adresse du terrain</label>
              <input
                name="terrainLocation"
                required
                placeholder="ex: Cocody, derrière l'église Saint-Jean"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>

            <GpsCaptureButton latName="terrainLatitude" lngName="terrainLongitude" />

            <div>
              <label className="mb-1 block text-sm font-medium">Type de document foncier</label>
              <select name="terrainDocumentType" required defaultValue="" className="w-full rounded-lg border border-gray-300 p-2 text-sm">
                <option value="" disabled>Choisir le type de document</option>
                <option value="Attestation villageoise / Lettre d'attribution">Attestation villageoise / Lettre d'attribution</option>
                <option value="ACD (Arrêté de Concession Définitive)">ACD (Arrêté de Concession Définitive)</option>
                <option value="Titre Foncier">Titre Foncier</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Numéro de référence</label>
                <input
                  name="terrainReferenceNumber"
                  required
                  placeholder="ex: n° de lot"
                  className="w-full rounded-lg border border-gray-300 p-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Superficie</label>
                <input
                  name="terrainArea"
                  required
                  placeholder="ex: 500 m²"
                  className="w-full rounded-lg border border-gray-300 p-2"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Notes complémentaires</label>
              <textarea
                name="terrainNotes"
                required
                rows={2}
                placeholder="Tout ce qui peut aider à situer ou comprendre le terrain"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
          </div>
        </div>

        <SubmitButton
          pendingLabel="Envoi en cours…"
          className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          Envoyer la demande à{" "}
          {artisan?.profiles?.full_name ? (isAdmin ? artisan.profiles.full_name : firstNameOnly(artisan.profiles.full_name)) : "le professionnel"}
        </SubmitButton>
      </form>
    </div>
  );
}
