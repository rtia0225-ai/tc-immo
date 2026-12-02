import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { createTesterAccount, deleteTesterAccount, createBotProfile, deleteBotProfile } from "./actions";

const BOT_KIND_OPTIONS = [
  { value: "architecte", label: "Architecte" },
  { value: "ingenieur", label: "Ingénieur génie civil" },
  { value: "technicien", label: "Chef de chantier (technicien)" },
];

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

  const { data: bots } = await supabase
    .from("profiles")
    .select("id, full_name, created_at, artisan_profiles ( trade )")
    .eq("is_test_bot", true)
    .order("created_at", { ascending: false });

  const createdToken = searchParams?.created;
  const createdTester = createdToken ? testers?.find((t) => t.token === createdToken) : null;
  const createdBotId = searchParams?.botCreated;
  const createdBot = createdBotId ? bots?.find((b) => b.id === createdBotId) : null;
  const baseUrl = "https://www.tcholding-immo.com";
  const linkFor = (token) => `${baseUrl}/testeur/${token}`;
  const botLinkFor = (id) => `${baseUrl}/artisans/${id}`;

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

        <h1 className="mt-12 font-heading text-2xl font-bold text-ink">Professionnels de test</h1>
        <p className="mt-1 text-sm text-gray-500">
          Des comptes professionnels (architecte, ingénieur, chef de chantier) qui répondent et agissent
          automatiquement à la place d'un vrai professionnel : réponse aux messages, dépôt des livrables et
          validation des étapes dès que le client paie, confirmation des rendez-vous proposés — tout, sauf
          l'appel vidéo lui-même. Ils n'apparaissent jamais dans les recherches publiques du site : donnez le
          lien de leur fiche aux testeurs pour qu'ils puissent les contacter ou démarrer un projet avec eux.
        </p>

        {createdBot && (
          <div className="mt-4 rounded-lg bg-forest-light p-4">
            <p className="text-sm font-bold text-forest-dark">Professionnel de test créé :</p>
            <p className="mt-1 break-all rounded-lg bg-white p-2 text-sm font-mono">{botLinkFor(createdBot.id)}</p>
            <p className="mt-1 text-xs text-gray-500">C'est ce lien qu'il faut donner aux testeurs.</p>
          </div>
        )}

        <form action={createBotProfile} className="mt-6 flex flex-col gap-3 rounded-lg bg-white p-5 shadow-card">
          <h2 className="font-heading text-sm font-bold">Nouveau professionnel de test</h2>
          <div>
            <label className="mb-1 block text-xs font-medium">Métier</label>
            <select name="kind" className="w-full rounded-lg border border-gray-300 p-2 text-sm">
              {BOT_KIND_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Nom (optionnel)</label>
            <input
              name="fullName"
              placeholder="ex: Koffi Jean-Marc"
              className="w-full rounded-lg border border-gray-300 p-2 text-sm"
            />
          </div>
          <button type="submit" className="mt-2 rounded-lg bg-brand py-2.5 font-heading text-sm font-bold text-white">
            Créer le professionnel de test
          </button>
        </form>

        <h2 className="mt-8 font-heading text-sm font-bold text-ink">Professionnels de test créés</h2>
        <div className="mt-3 flex flex-col gap-2">
          {(bots || []).map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 text-sm shadow-card">
              <div className="min-w-0">
                <p className="truncate font-medium">{b.full_name} · {b.artisan_profiles?.trade || "—"}</p>
                <p className="mt-0.5 truncate text-xs text-gray-500">{botLinkFor(b.id)}</p>
              </div>
              <form action={deleteBotProfile}>
                <input type="hidden" name="id" value={b.id} />
                <button type="submit" className="shrink-0 text-xs font-bold text-red-500">Supprimer</button>
              </form>
            </div>
          ))}
          {(!bots || bots.length === 0) && <p className="text-sm text-gray-400">Aucun professionnel de test pour le moment.</p>}
        </div>
      </div>
    </div>
  );
}
