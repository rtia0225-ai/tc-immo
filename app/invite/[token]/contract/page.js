import { createAdminClient } from "@/lib/supabase/admin";
import { providerContractParagraphs, PROVIDER_CONTRACTS } from "@/lib/providerContracts";
import NdaDocument from "@/components/NdaDocument";
import ProviderContractSignForm from "@/components/ProviderContractSignForm";
import { redirect } from "next/navigation";

// Page publique (pas de connexion requise) sur laquelle atterrit un
// professionnel qui clique sur son lien d'invitation : il lit le contrat
// de partenariat correspondant à son métier, sans durée limitée, puis le
// signe à main levée avant d'être envoyé créer son compte — cf. demande
// de Rose du 2026-12-06.
export default async function ProviderContractPage({ params, searchParams }) {
  const { token } = params;
  const admin = createAdminClient();

  const { data: invite } = await admin
    .from("artisan_invites")
    .select("id, trade, used_at")
    .eq("token", token)
    .maybeSingle();

  if (!invite) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-heading text-xl font-bold text-ink">Lien invalide</h1>
        <p className="mt-2 text-sm text-gray-500">
          Ce lien d&apos;invitation n&apos;existe pas ou n&apos;est plus valide. Contactez TCHolding-Immo pour en obtenir un nouveau.
        </p>
      </div>
    );
  }

  const trade = invite.trade;
  if (!PROVIDER_CONTRACTS[trade]) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-heading text-xl font-bold text-ink">Lien incomplet</h1>
        <p className="mt-2 text-sm text-gray-500">
          Ce lien n&apos;indique pas de métier reconnu. Contactez TCHolding-Immo.
        </p>
      </div>
    );
  }

  const { data: existingSignature } = await admin
    .from("provider_contract_signatures")
    .select("id")
    .eq("invite_id", invite.id)
    .maybeSingle();

  if (existingSignature) {
    redirect(`/auth/signup?role=artisan&invite=${token}`);
  }

  const paragraphs = providerContractParagraphs(trade, "…………………………………");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-heading text-2xl font-bold text-ink">Contrat de partenariat — {PROVIDER_CONTRACTS[trade].label}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Prenez le temps de lire ce contrat avant de signer, sans limite de durée.
      </p>

      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <div className="mt-6">
        <NdaDocument paragraphs={paragraphs} />
      </div>

      <ProviderContractSignForm token={token} trade={trade} />
    </div>
  );
}
