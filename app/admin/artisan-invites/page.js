import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { createArtisanInvite, deleteArtisanInvite } from "./actions";
import { PROVIDER_CONTRACTS } from "@/lib/providerContracts";

export default async function ArtisanInvitesPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: myProfile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!myProfile?.is_admin) redirect("/dashboard");

  const { data: invites } = await supabase
    .from("artisan_invites")
    .select("*")
    .order("created_at", { ascending: false });

  const createdToken = searchParams?.created;
  const createdInvite = createdToken ? invites?.find((i) => i.token === createdToken) : null;
  const baseUrl = "https://www.tcholding-immo.com";
  // Le lien mène d'abord sur le contrat de partenariat professionnel /
  // plateforme (texte propre à chaque métier) ; une fois signé, la
  // personne est envoyée vers la création de son compte — cf. demande de
  // Rose du 2026-12-06.
  const linkFor = (token) => `${baseUrl}/invite/${token}/contract`;

  return (
    <div>
      <AdminNav current="/admin/artisan-invites" />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold text-ink">Inviter un professionnel</h1>
        <p className="mt-1 text-sm text-gray-500">
          Pour quelqu'un que vous avez déjà rencontré : générez un lien, envoyez-le-lui. Il arrive d'abord
          sur le contrat de partenariat correspondant à son métier (sans durée limitée pour le lire), le
          signe à main levée — une copie lui est envoyée par e-mail, ainsi qu'à vous — puis il est envoyé
          vers le vrai formulaire d'inscription, où il renseigne lui-même toutes ses informations et ses
          identifiants. La seule différence : pas de rendez-vous visio à réserver (puisque vous l'avez déjà
          rencontré), et son compte est directement approuvé.
        </p>

        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        {createdInvite && (
          <div className="mt-4 rounded-lg bg-forest-light p-4">
            <p className="text-sm font-bold text-forest-dark">Lien créé :</p>
            <p className="mt-1 break-all rounded-lg bg-white p-2 text-sm font-mono">{linkFor(createdInvite.token)}</p>
            <p className="mt-1 text-xs text-gray-500">Copiez-le et envoyez-le par SMS/WhatsApp.</p>
          </div>
        )}

        <form action={createArtisanInvite} className="mt-6 flex flex-col gap-3 rounded-lg bg-white p-5 shadow-card">
          <h2 className="font-heading text-sm font-bold">Nouvelle invitation</h2>

          <div>
            <label className="mb-1 block text-xs font-medium">Métier</label>
            <select name="trade" required className="w-full rounded-lg border border-gray-300 p-2 text-sm">
              <option value="">— Choisir —</option>
              {Object.keys(PROVIDER_CONTRACTS).map((trade) => (
                <option key={trade} value={trade}>{trade}</option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-gray-400">
              Détermine le contrat de partenariat affiché avant l&apos;inscription.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Note pour vous-même (optionnel)</label>
            <input
              name="note"
              placeholder="ex: Maçon rencontré le 28/11 à Bingerville"
              className="w-full rounded-lg border border-gray-300 p-2 text-sm"
            />
            <p className="mt-1 text-[11px] text-gray-400">
              Juste pour vous aider à vous souvenir à qui ce lien est destiné — jamais montré au professionnel.
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" name="preApproved" defaultChecked className="h-4 w-4 rounded border-gray-300" />
            Déjà rencontré(e)/vérifié(e) : pas de rendez-vous visio, compte approuvé directement
          </label>

          <button type="submit" className="mt-2 rounded-lg bg-brand py-2.5 font-heading text-sm font-bold text-white">
            Générer le lien d'invitation
          </button>
        </form>

        <h2 className="mt-8 font-heading text-sm font-bold text-ink">Invitations envoyées</h2>
        <div className="mt-3 flex flex-col gap-2">
          {(invites || []).map((inv) => (
            <div key={inv.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 text-sm shadow-card">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {inv.trade ? `${inv.trade} — ` : ""}
                  {inv.note || "(sans note)"}
                </p>
                <p className="mt-0.5 truncate text-xs text-gray-500">
                  {inv.used_at ? `Compte créé le ${new Date(inv.used_at).toLocaleDateString("fr-FR")}` : linkFor(inv.token)}
                </p>
              </div>
              {!inv.used_at && (
                <form action={deleteArtisanInvite}>
                  <input type="hidden" name="id" value={inv.id} />
                  <button type="submit" className="shrink-0 text-xs font-bold text-red-500">Annuler</button>
                </form>
              )}
            </div>
          ))}
          {(!invites || invites.length === 0) && <p className="text-sm text-gray-400">Aucune invitation pour le moment.</p>}
        </div>
      </div>
    </div>
  );
}
