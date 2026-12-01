import { createAdminClient } from "@/lib/supabase/admin";
import { claimArtisanInvite } from "./actions";
import { firstNameOnly } from "@/lib/displayName";

export default async function InviteLandingPage({ params, searchParams }) {
  const admin = createAdminClient();
  const { data: invite } = await admin
    .from("artisan_invites")
    .select("full_name, trade, used_at")
    .eq("token", params.token)
    .maybeSingle();

  if (!invite) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-heading text-lg font-bold text-ink">Lien introuvable</h1>
        <p className="mt-2 text-sm text-gray-500">
          Ce lien d'invitation n'existe pas ou a expiré. Contactez TCHolding-Immo pour en recevoir un nouveau.
        </p>
      </div>
    );
  }

  if (invite.used_at) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-heading text-lg font-bold text-ink">Ce lien a déjà été utilisé</h1>
        <p className="mt-2 text-sm text-gray-500">
          Votre compte a déjà été créé. <a href="/auth/login" className="text-brand underline">Connectez-vous ici</a>.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-lg bg-forest p-5 text-white">
        <p className="font-heading text-lg font-bold">Bienvenue, {firstNameOnly(invite.full_name)} 👋</p>
        <p className="mt-1 text-sm text-white/80">
          TCHolding-Immo vous a préparé un espace professionnel{invite.trade ? ` (${invite.trade})` : ""}.
          Il ne reste que 3 étapes :
        </p>
        <ol className="mt-3 flex flex-col gap-1.5 text-sm">
          <li>1️⃣ Créez votre mot de passe ci-dessous</li>
          <li>2️⃣ Vous serez connecté(e) automatiquement</li>
          <li>3️⃣ Complétez les quelques informations manquantes de votre profil</li>
        </ol>
      </div>

      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <form action={claimArtisanInvite} className="mt-5 flex flex-col gap-3">
        <input type="hidden" name="token" value={params.token} />
        <div>
          <label className="mb-1 block text-sm font-medium">Créer mon mot de passe</label>
          <input type="password" name="password" required minLength={8} placeholder="8 caractères minimum" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Confirmer le mot de passe</label>
          <input type="password" name="confirmPassword" required minLength={8} className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
        </div>
        <button type="submit" className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white">
          Créer mon compte et continuer
        </button>
      </form>
    </div>
  );
}
