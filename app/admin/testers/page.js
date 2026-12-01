import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { createTesterAccount, deleteTesterAccount } from "./actions";

export default async function TestersPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: myProfile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!myProfile?.is_admin) redirect("/dashboard");

  const { data: testers } = await supabase
    .from("tester_accounts")
    .select("*")
    .order("created_at", { ascending: false });

  const createdToken = searchParams?.created;
  const createdTester = createdToken ? testers?.find((t) => t.token === createdToken) : null;
  const baseUrl = "https://www.tcholding-immo.com";
  const linkFor = (token) => `${baseUrl}/testeur/${token}`;

  return (
    <div>
      <AdminNav current="/admin/testers" />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold text-ink">Liens testeurs</h1>
        <p className="mt-1 text-sm text-gray-500">
          Créez un compte client de test et obtenez un lien à donner à quelqu'un qui veut essayer la
          plateforme. En cliquant sur le lien, la personne arrive directement sur son tableau de bord, déjà
          connectée — aucun mot de passe à saisir. Tous les boutons fonctionnent normalement : contacter un
          professionnel, démarrer un projet, prendre rendez-vous, payer une étape, etc.
        </p>

        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        {createdTester && (
          <div className="mt-4 rounded-lg bg-forest-light p-4">
            <p className="text-sm font-bold text-forest-dark">Lien créé :</p>
            <p className="mt-1 break-all rounded-lg bg-white p-2 text-sm font-mono">{linkFor(createdTester.token)}</p>
            <p className="mt-1 text-xs text-gray-500">Copiez-le et envoyez-le par SMS/WhatsApp au testeur.</p>
          </div>
        )}

        <form action={createTesterAccount} className="mt-6 flex flex-col gap-3 rounded-lg bg-white p-5 shadow-card">
          <h2 className="font-heading text-sm font-bold">Nouveau testeur</h2>
          <div>
            <label className="mb-1 block text-xs font-medium">Nom du testeur (optionnel, juste pour vous)</label>
            <input
              name="label"
              placeholder="ex: Testeur Marie"
              className="w-full rounded-lg border border-gray-300 p-2 text-sm"
            />
          </div>
          <button type="submit" className="mt-2 rounded-lg bg-brand py-2.5 font-heading text-sm font-bold text-white">
            Créer le compte et générer le lien
          </button>
        </form>

        <h2 className="mt-8 font-heading text-sm font-bold text-ink">Testeurs créés</h2>
        <div className="mt-3 flex flex-col gap-2">
          {(testers || []).map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 text-sm shadow-card">
              <div className="min-w-0">
                <p className="truncate font-medium">{t.label || "(sans nom)"}</p>
                <p className="mt-0.5 truncate text-xs text-gray-500">{linkFor(t.token)}</p>
              </div>
              <form action={deleteTesterAccount}>
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className="shrink-0 text-xs font-bold text-red-500">Supprimer</button>
              </form>
            </div>
          ))}
          {(!testers || testers.length === 0) && <p className="text-sm text-gray-400">Aucun testeur pour le moment.</p>}
        </div>
      </div>
    </div>
  );
}
