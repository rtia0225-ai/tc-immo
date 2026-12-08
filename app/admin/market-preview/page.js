import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";

// Prévisualisation des deux offres (Côte d'Ivoire / diaspora), détectées
// normalement par la localisation de la connexion : ces deux liens
// forcent l'une ou l'autre (via ?market=..., lu par le middleware) pour
// que Rose puisse voir à quoi ressemble chaque version sans avoir à se
// connecter depuis l'étranger ou la Côte d'Ivoire (demande du 2026-12-08).
export default async function MarketPreviewPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: myProfile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!myProfile?.is_admin) redirect("/dashboard");

  return (
    <div>
      <AdminNav current="/admin/market-preview" />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold text-ink">Aperçu Côte d'Ivoire / Diaspora</h1>
        <p className="mt-1 text-sm text-gray-500">
          Le site s'adapte normalement tout seul selon la localisation de la personne qui le visite. Les deux
          liens ci-dessous forcent l'une ou l'autre version, pour que vous puissiez les comparer.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <a
            href="/?market=ci"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-gray-200 bg-white p-5 text-center shadow-card hover:border-forest"
          >
            <p className="font-heading font-bold text-ink">Version Côte d'Ivoire</p>
            <p className="mt-1 text-xs text-gray-500">Ouvre l'accueil en version locale, dans un nouvel onglet.</p>
          </a>
          <a
            href="/?market=diaspora"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-gray-200 bg-white p-5 text-center shadow-card hover:border-forest"
          >
            <p className="font-heading font-bold text-ink">Version Diaspora</p>
            <p className="mt-1 text-xs text-gray-500">Ouvre l'accueil en version diaspora, dans un nouvel onglet.</p>
          </a>
        </div>

        <p className="mt-6 text-xs text-gray-400">
          Une fois ouvert, l'onglet garde cette version pendant 6 mois (même en changeant de page), jusqu'à ce
          que vous rouvriez l'un de ces deux liens ou effaciez les cookies du site.
        </p>
      </div>
    </div>
  );
}
