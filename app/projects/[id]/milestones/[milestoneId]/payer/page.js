import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { releasePayment } from "@/app/projects/milestones-actions";

// Page de paiement : imite l'interface d'un vrai prestataire de paiement
// (carte bancaire) pour que le parcours client soit réaliste à tester.
// Aucune des informations saisies ici n'est enregistrée ni vérifiée — c'est
// un environnement de test, n'importe quel numéro valide le paiement. Le
// bouton appelle directement releasePayment(), la même action que le reste
// de la plateforme utilise pour débloquer un paiement.
export default async function PayMilestonePage({ params, searchParams }) {
  const supabase = createClient();
  const { id: projectId, milestoneId } = params;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: project } = await supabase.from("projects").select("id, title, client_id, currency").eq("id", projectId).single();
  if (!project) return <p className="px-4 py-12">Projet introuvable.</p>;

  if (project.client_id !== user.id) {
    redirect(`/projects/${projectId}`);
  }

  const { data: milestone } = await supabase
    .from("project_milestones")
    .select("id, title, amount, paid_at, artisan:artisan_id ( profiles ( full_name ) )")
    .eq("id", milestoneId)
    .single();

  if (!milestone) return <p className="px-4 py-12">Étape introuvable.</p>;

  if (milestone.paid_at) {
    redirect(`/projects/${projectId}`);
  }

  const amount = milestone.amount != null ? Number(milestone.amount).toLocaleString("fr-FR") : "—";
  const currency = project.currency || "XOF";

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Link href={`/projects/${projectId}`} className="text-sm text-gray-500 hover:text-brand">
        ← Annuler
      </Link>

      <div className="mt-4 rounded-lg bg-ink p-5 text-white">
        <p className="text-xs uppercase tracking-wide text-white/60">Montant à payer</p>
        <p className="mt-1 font-heading text-3xl font-bold">{amount} {currency}</p>
        <p className="mt-2 text-sm text-white/70">{milestone.title} · {project.title}</p>
      </div>

      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <div className="mt-6 rounded-lg bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-bold">💳 Carte bancaire</span>
          <span className="text-[11px] text-gray-400">Paiement sécurisé</span>
        </div>

        <form action={releasePayment} className="flex flex-col gap-3">
          <input type="hidden" name="milestoneId" value={milestone.id} />
          <input type="hidden" name="projectId" value={project.id} />

          <div>
            <label className="mb-1 block text-xs font-medium">Numéro de carte</label>
            <input
              name="cardNumber"
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              required
              className="w-full rounded-lg border border-gray-300 p-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Nom du titulaire</label>
            <input name="cardHolder" required className="w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Expiration (MM/AA)</label>
              <input name="cardExpiry" placeholder="12/29" maxLength={5} required className="w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">CVV</label>
              <input name="cardCvv" inputMode="numeric" placeholder="123" maxLength={3} required className="w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
          </div>

          <button
            type="submit"
            className="mt-3 rounded-lg bg-forest py-3 font-heading font-bold text-white hover:bg-forest-dark"
          >
            Payer {amount} {currency}
          </button>
          <p className="text-center text-[11px] text-gray-400">
            Environnement de test — aucune donnée bancaire réelle n'est requise ni conservée.
          </p>
        </form>
      </div>
    </div>
  );
}
