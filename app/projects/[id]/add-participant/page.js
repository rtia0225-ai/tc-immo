import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { addParticipant } from "../../actions";
import { CONSTRUCTION_SERVICES } from "@/lib/constants";
import SubmitButton from "@/components/SubmitButton";
import Link from "next/link";
import { firstNameOnly, tradeLabel } from "@/lib/displayName";

export default async function AddParticipantPage({ params, searchParams }) {
  const supabase = createClient();
  const { id: projectId } = params;
  const { trade, artisan: selectedArtisanId } = searchParams || {};

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: project } = await supabase
    .from("projects")
    .select("client_id, artisan_id, title, currency")
    .eq("id", projectId)
    .single();

  if (!project || project.client_id !== user.id) {
    redirect(`/projects/${projectId}`);
  }

  // Les professionnels de test ne doivent jamais apparaître pour un vrai
  // client — seulement pour un compte testeur ou l'admin (cf. demande de
  // Rose du 2026-12-06, même règle que /artisans).
  const { data: viewerProfile } = await supabase.from("profiles").select("is_tester, is_admin").eq("id", user.id).single();
  const viewerIsTester = !!viewerProfile?.is_tester || !!viewerProfile?.is_admin;

  // --- Étape 2 : l'artisan est choisi, on définit sa prestation ---
  if (selectedArtisanId) {
    const { data: artisan } = await supabase
      .from("artisan_profiles")
      .select("id, trade, currency, profiles ( full_name, is_test_bot )")
      .eq("id", selectedArtisanId)
      .single();

    // Un vrai client ne doit jamais pouvoir contacter un professionnel de
    // test, même en devinant/collant directement l'URL.
    if (artisan?.profiles?.is_test_bot && !viewerIsTester) {
      redirect(`/projects/${projectId}/add-participant`);
    }

    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="font-heading text-2xl font-bold">Prestation de {firstNameOnly(artisan?.profiles?.full_name)}</h1>
        <p className="mt-1 text-sm text-gray-500">{tradeLabel(artisan?.trade, artisan?.profiles?.is_test_bot)}, projet "{project.title}"</p>

        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        <form action={addParticipant} className="mt-6 flex flex-col gap-4">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="artisanId" value={selectedArtisanId} />

          <div>
            <label className="mb-1 block text-sm font-medium">Description de sa prestation</label>
            <textarea
              name="description"
              rows={3}
              placeholder="ex: Installation électrique complète du rez-de-chaussée"
              className="w-full rounded-lg border border-gray-300 p-2"
            />
          </div>

          <SubmitButton
            pendingLabel="Envoi en cours…"
            className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            Envoyer la demande à {artisan?.profiles?.full_name ? firstNameOnly(artisan.profiles.full_name) : "ce professionnel"}
          </SubmitButton>
        </form>
      </div>
    );
  }

  // --- Étape 1 : choisir l'artisan à ajouter ---
  const { data: existingParticipants } = await supabase
    .from("project_participants")
    .select("artisan_id")
    .eq("project_id", projectId);

  const excludedIds = [project.artisan_id, ...(existingParticipants || []).map((p) => p.artisan_id)];

  let query = supabase
    .from("artisan_profiles")
    .select(`id, trade, is_verified, profiles ( full_name, city, avatar_url, is_test_bot )`)
    .order("is_verified", { ascending: false });

  if (trade) query = query.eq("trade", trade);

  const { data: allArtisans } = await query;
  const artisans = (allArtisans || []).filter(
    (a) => !excludedIds.includes(a.id) && (viewerIsTester || !a.profiles?.is_test_bot)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-heading text-2xl font-bold text-ink">Ajouter un participant</h1>
      <p className="mt-1 text-sm text-gray-500">Au projet "{project.title}"</p>

      <form action={`/projects/${projectId}/add-participant`} className="mt-4 flex gap-2">
        <select
          name="trade"
          defaultValue={trade || ""}
          className="flex-1 rounded-lg border border-gray-300 p-2 text-sm"
        >
          <option value="">Tous les métiers</option>
          {CONSTRUCTION_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-black">
          Filtrer
        </button>
      </form>

      {artisans.length === 0 ? (
        <p className="mt-8 text-gray-500">Aucun professionnel disponible pour ce métier.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-3">
          {artisans.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg bg-white shadow-card p-4">
              <div className="flex items-center gap-3">
                {a.profiles?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.profiles.avatar_url} alt={firstNameOnly(a.profiles?.full_name)} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-xs font-bold text-gray-300">
                    {firstNameOnly(a.profiles?.full_name).slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-ink">{firstNameOnly(a.profiles?.full_name)}</p>
                  <p className="text-xs text-gray-500">{tradeLabel(a.trade, a.profiles?.is_test_bot)} · {a.profiles?.city}</p>
                </div>
              </div>
              <Link
                href={`/projects/${projectId}/add-participant?artisan=${a.id}`}
                className="rounded-md bg-brand px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-dark"
              >
                Choisir
              </Link>
            </div>
          ))}
        </div>
      )}

      <Link href={`/projects/${projectId}`} className="mt-6 inline-block text-sm text-brand hover:underline">
        ← Retour au projet
      </Link>
    </div>
  );
}
