import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { toggleSuspended, deleteProfile } from "../actions";
import { CONSTRUCTION_SERVICES } from "@/lib/constants";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

// Filtres et tri ajoutés le 18/12/2026 (demande de Rose) : statut
// (activé/en attente/refusé), pièce d'identité fournie ou non, tri par
// inscription ou par dernière mise à jour. Les comptes de test/testeur/
// simulation sont exclus par défaut (ils ont leurs propres espaces :
// Testeurs, En attente) pour que les vraies inscriptions ne soient pas
// noyées dedans.

const STATUS_LABELS = { approved: "Activé", pending: "En attente", rejected: "Refusé" };

export default async function AdminArtisansPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: myProfile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!myProfile?.is_admin) redirect("/dashboard");

  const selectedTrade = searchParams?.trade || "";
  const selectedStatus = searchParams?.status || "";
  const selectedId = searchParams?.id || "";
  const sort = searchParams?.sort === "updated" ? "updated" : "recent";
  const includeTest = searchParams?.includeTest === "1";

  let query = supabase
    .from("artisan_profiles")
    .select(
      `id, trade, is_verified, is_suspended, is_featured, created_at,
       professional_order_uploaded_at, insurance_uploaded_at,
       profiles!inner ( full_name, phone, city, avatar_url, id_document_url, id_document_uploaded_at, approval_status, created_at, is_test_bot, is_tester, is_simulation_bot )`
    )
    .order("id", { ascending: false });

  if (selectedTrade) query = query.eq("trade", selectedTrade);
  if (selectedStatus) query = query.eq("profiles.approval_status", selectedStatus);

  const { data: rows } = await query;

  let artisans = (rows || []).filter(
    (a) => includeTest || (!a.profiles?.is_test_bot && !a.profiles?.is_tester && !a.profiles?.is_simulation_bot)
  );

  if (selectedId === "yes") artisans = artisans.filter((a) => !!a.profiles?.id_document_url);
  if (selectedId === "no") artisans = artisans.filter((a) => !a.profiles?.id_document_url);

  const lastUpdateOf = (a) => {
    const dates = [a.profiles?.id_document_uploaded_at, a.professional_order_uploaded_at, a.insurance_uploaded_at].filter(Boolean);
    return dates.length ? new Date(Math.max(...dates.map((d) => new Date(d)))) : null;
  };

  artisans = [...artisans].sort((a, b) => {
    if (sort === "updated") {
      const ua = lastUpdateOf(a);
      const ub = lastUpdateOf(b);
      if (!ua && !ub) return 0;
      if (!ua) return 1;
      if (!ub) return -1;
      return ub - ua;
    }
    return new Date(b.profiles?.created_at || b.created_at) - new Date(a.profiles?.created_at || a.created_at);
  });

  const baseParams = (overrides = {}) => {
    const p = new URLSearchParams({
      ...(selectedTrade && { trade: selectedTrade }),
      ...(selectedStatus && { status: selectedStatus }),
      ...(selectedId && { id: selectedId }),
      sort,
      ...(includeTest && { includeTest: "1" }),
      ...overrides,
    });
    return `/admin/artisans?${p.toString()}`;
  };

  return (
    <div>
      <AdminNav current="/admin/artisans" />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">
              Professionnels inscrits ({artisans?.length || 0})
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {sort === "updated" ? "Triés par dernière mise à jour." : "Triés du plus récent inscrit au plus ancien."}
            </p>
          </div>

          <form action="/admin/artisans" className="flex flex-wrap items-center gap-2">
            <select
              name="trade"
              defaultValue={selectedTrade}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-ink"
            >
              <option value="">Tous les métiers</option>
              {CONSTRUCTION_SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              name="status"
              defaultValue={selectedStatus}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-ink"
            >
              <option value="">Tous les statuts</option>
              <option value="approved">Activé</option>
              <option value="pending">En attente</option>
              <option value="rejected">Refusé</option>
            </select>
            <select
              name="id"
              defaultValue={selectedId}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-ink"
            >
              <option value="">Pièce d'identité : toutes</option>
              <option value="yes">Pièce d'identité fournie</option>
              <option value="no">Pièce d'identité manquante</option>
            </select>
            <select
              name="sort"
              defaultValue={sort}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-ink"
            >
              <option value="recent">Tri : inscription récente</option>
              <option value="updated">Tri : mise à jour récente</option>
            </select>
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <input type="checkbox" name="includeTest" value="1" defaultChecked={includeTest} />
              Inclure comptes de test
            </label>
            <button
              type="submit"
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Filtrer
            </button>
          </form>
        </div>

        {searchParams?.success && (
          <p className="mt-4 rounded-lg bg-forest-light p-3 text-sm text-forest">{searchParams.success}</p>
        )}
        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {artisans?.length === 0 && <p className="text-sm text-gray-500">Aucun professionnel ne correspond à ces filtres.</p>}
          {artisans?.map((a) => {
            const returnTo = baseParams();
            const lastUpdate = lastUpdateOf(a);
            return (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white shadow-card p-4"
              >
                <Link
                  href={`/admin/artisans/${a.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-80"
                >
                  {a.profiles?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.profiles.avatar_url} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-50 text-xs font-bold text-gray-300">
                      {a.profiles?.full_name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{a.profiles?.full_name}</p>
                    <p className="truncate text-xs text-gray-500">
                      {a.trade} · {a.profiles?.city} · Inscrit le {new Date(a.profiles?.created_at || a.created_at).toLocaleDateString("fr-FR")}
                      {sort === "updated" && lastUpdate && ` · Mis à jour le ${lastUpdate.toLocaleDateString("fr-FR")}`}
                    </p>
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  {a.is_featured && (
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-gold">
                      ★ Mis en avant
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      a.profiles?.approval_status === "approved"
                        ? "bg-forest-light text-forest"
                        : a.profiles?.approval_status === "rejected"
                          ? "bg-red-50 text-red-600"
                          : "bg-gold/20 text-gold"
                    }`}
                  >
                    {STATUS_LABELS[a.profiles?.approval_status] || a.profiles?.approval_status}
                  </span>
                  {!a.profiles?.id_document_url && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                      Pas de pièce d'identité
                    </span>
                  )}
                  {a.is_verified ? (
                    <span className="rounded-full bg-forest-light px-2 py-0.5 text-[10px] font-bold text-forest">
                      Vérifié
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500">
                      Non vérifié
                    </span>
                  )}
                  {a.is_suspended && (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      Suspendu
                    </span>
                  )}

                  <form action={toggleSuspended}>
                    <input type="hidden" name="artisanId" value={a.id} />
                    <input type="hidden" name="isSuspended" value={String(a.is_suspended)} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button
                      type="submit"
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white ${
                        a.is_suspended ? "bg-forest hover:bg-forest-dark" : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {a.is_suspended ? "Réactiver" : "Suspendre"}
                    </button>
                  </form>

                  <form action={deleteProfile}>
                    <input type="hidden" name="userId" value={a.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <input type="hidden" name="listPath" value="/admin/artisans" />
                    <ConfirmSubmitButton
                      confirmText="Supprimer définitivement ce profil ?"
                      className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      Supprimer
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
