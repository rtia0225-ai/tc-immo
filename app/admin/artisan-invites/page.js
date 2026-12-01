import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { CONSTRUCTION_SERVICES, MOBILE_MONEY_OPERATORS } from "@/lib/constants";
import { createArtisanInvite, deleteArtisanInvite } from "./actions";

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

  return (
    <div>
      <AdminNav current="/admin/artisan-invites" />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold text-ink">Inviter un professionnel</h1>
        <p className="mt-1 text-sm text-gray-500">
          Pour un professionnel déjà rencontré/vérifié : renseignez ses infos ici, puis envoyez-lui le lien
          généré. Il atterrit directement sur une page pré-remplie à son nom, crée son mot de passe, et
          complète ce qu'il reste à compléter — sans passer par le formulaire d'inscription public.
        </p>

        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        {createdInvite && (
          <div className="mt-4 rounded-lg bg-forest-light p-4">
            <p className="text-sm font-bold text-forest-dark">Lien créé pour {createdInvite.full_name} :</p>
            <p className="mt-1 break-all rounded-lg bg-white p-2 text-sm font-mono">
              {baseUrl}/invite/{createdInvite.token}
            </p>
            <p className="mt-1 text-xs text-gray-500">Copiez-le et envoyez-le par SMS/WhatsApp.</p>
          </div>
        )}

        <form action={createArtisanInvite} className="mt-6 flex flex-col gap-3 rounded-lg bg-white p-5 shadow-card">
          <h2 className="font-heading text-sm font-bold">Nouvelle invitation</h2>

          <div>
            <label className="mb-1 block text-xs font-medium">Nom complet *</label>
            <input name="fullName" required className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Téléphone</label>
              <input name="phone" placeholder="07 00 00 00 00" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Ville</label>
              <input name="city" placeholder="Abidjan - Cocody" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Métier</label>
            <select name="trade" className="w-full rounded-lg border border-gray-300 p-2 text-sm">
              <option value="">— Choisir —</option>
              {CONSTRUCTION_SERVICES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Spécialités (optionnel)</label>
            <select name="services" multiple className="h-28 w-full rounded-lg border border-gray-300 p-2 text-sm">
              {CONSTRUCTION_SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Présentation / bio (optionnel)</label>
            <textarea name="bio" rows={3} className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Années d'expérience</label>
              <input name="yearsExperience" type="number" min="0" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tarification (indicatif)</label>
              <input name="pricingInfo" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Mobile money</label>
              <select name="mobileMoneyOperator" className="w-full rounded-lg border border-gray-300 p-2 text-sm">
                <option value="">—</option>
                {MOBILE_MONEY_OPERATORS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Numéro mobile money</label>
              <input name="mobileMoneyNumber" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" name="preApproved" defaultChecked className="h-4 w-4 rounded border-gray-300" />
            Déjà vérifié(e) par vous — passe directement en statut "approuvé"
          </label>

          <button type="submit" className="mt-2 rounded-lg bg-brand py-2.5 font-heading text-sm font-bold text-white">
            Générer le lien d'invitation
          </button>
        </form>

        <h2 className="mt-8 font-heading text-sm font-bold text-ink">Invitations envoyées</h2>
        <div className="mt-3 flex flex-col gap-2">
          {(invites || []).map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-lg bg-white p-3 text-sm shadow-card">
              <div>
                <p className="font-medium">{inv.full_name} <span className="text-xs text-gray-400">· {inv.trade || "métier non précisé"}</span></p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {inv.used_at ? `Compte créé le ${new Date(inv.used_at).toLocaleDateString("fr-FR")}` : `En attente · ${baseUrl}/invite/${inv.token}`}
                </p>
              </div>
              {!inv.used_at && (
                <form action={deleteArtisanInvite}>
                  <input type="hidden" name="id" value={inv.id} />
                  <button type="submit" className="text-xs font-bold text-red-500">Annuler</button>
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
