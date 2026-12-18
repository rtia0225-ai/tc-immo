import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";

export default async function AdminClientsPage({ searchParams }) {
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

  const includeTest = searchParams?.includeTest === "1";

  const { data: rows } = await supabase
    .from("profiles")
    .select("id, full_name, phone, country, city, avatar_url, created_at, is_test_bot, is_tester, is_simulation_bot")
    .eq("role", "client")
    .order("created_at", { ascending: false });

  const clients = (rows || []).filter((c) => includeTest || (!c.is_test_bot && !c.is_tester && !c.is_simulation_bot));

  return (
    <div>
      <AdminNav current="/admin/clients" />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">
              Clients inscrits ({clients?.length || 0})
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Triés du plus récent au plus ancien, les nouvelles inscriptions apparaissent en haut.
            </p>
          </div>
          <form action="/admin/clients" className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <input type="checkbox" name="includeTest" value="1" defaultChecked={includeTest} />
              Inclure comptes de test
            </label>
            <button type="submit" className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark">
              Appliquer
            </button>
          </form>
        </div>

        {searchParams?.success && (
          <p className="mt-4 rounded-lg bg-forest-light p-3 text-sm text-forest">{searchParams.success}</p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {clients?.map((c) => (
            <Link
              key={c.id}
              href={`/admin/clients/${c.id}`}
              className="flex items-center justify-between rounded-lg bg-white shadow-card p-4 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                {c.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-xs font-bold text-gray-300">
                    {c.full_name?.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-ink">{c.full_name}</p>
                  <p className="text-xs text-gray-500">{c.phone} · {c.city}{c.country ? `, ${c.country}` : ""}</p>
                </div>
              </div>
              <p className="text-xs text-gray-400">
                {c.created_at ? new Date(c.created_at).toLocaleDateString("fr-FR") : ""}
              </p>
            </Link>
          ))}
          {(!clients || clients.length === 0) && (
            <p className="text-sm text-gray-500">Aucun client inscrit pour le moment.</p>
          )}
        </div>
      </div>
    </div>
  );
}
