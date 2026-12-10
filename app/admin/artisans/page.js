import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { toggleSuspended, deleteProfile } from "../actions";
import { CONSTRUCTION_SERVICES } from "@/lib/constants";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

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

  let query = supabase
    .from("artisan_profiles")
    .select(
      `id, trade, is_verified, is_suspended, is_featured, created_at,
       profiles ( full_name, phone, city, avatar_url, id_document_url, created_at )`
    )
    .order("id", { ascending: false });

  if (selectedTrade) query = query.eq("trade", selectedTrade);

  const { data: artisans } = await query;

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
              Triés du plus récent au plus ancien.
            </p>
          </div>

          <form action="/admin/artisans" className="flex items-center gap-2">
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
          {artisans?.map((a) => {
            const returnTo = `/admin/artisans${selectedTrade ? `?trade=${encodeURIComponent(selectedTrade)}` : ""}`;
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
                    <p className="truncate text-xs text-gray-500">{a.trade} · {a.profiles?.city}</p>
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  {a.is_featured && (
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-gold">
                      ★ Mis en avant
                    </span>
                  )}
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
