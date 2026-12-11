import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { deleteProfile } from "../../actions";

export default async function AdminClientDetailPage({ params, searchParams }) {
  const supabase = createClient();
  const { id } = params;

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

  const { data: client } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("role", "client")
    .single();

  if (!client) return <p className="px-4 py-12">Client introuvable.</p>;

  const { data: projects } = await supabase
    .from("projects")
    .select("id, title, status")
    .eq("client_id", id)
    .eq("is_simulation", false)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/admin/clients" className="text-sm text-brand hover:underline">
        ← Tous les clients
      </Link>

      <div className="mt-4 flex items-center gap-4">
        {client.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={client.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 font-heading text-lg font-bold text-gray-300">
            {client.full_name?.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">{client.full_name}</h1>
          <p className="text-sm text-gray-500">{client.city}{client.country ? `, ${client.country}` : ""}</p>
        </div>
      </div>

      {searchParams?.error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <div className="mt-6 rounded-lg bg-white shadow-card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Informations</p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-gray-400">Téléphone</dt><dd>{client.phone || "N/A"}</dd></div>
          <div><dt className="text-gray-400">Ville</dt><dd>{client.city || "N/A"}</dd></div>
          <div><dt className="text-gray-400">Pays</dt><dd>{client.country || "N/A"}</dd></div>
          <div><dt className="text-gray-400">Inscrit le</dt><dd>{client.created_at ? new Date(client.created_at).toLocaleDateString("fr-FR") : "N/A"}</dd></div>
        </dl>
      </div>

      <div className="mt-4 rounded-lg bg-white shadow-card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
          Projets ({projects?.length || 0})
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {projects?.length === 0 && <p className="text-sm text-gray-500">Aucun projet.</p>}
          {projects?.map((p) => (
            <div key={p.id} className="rounded-lg bg-gray-50 p-3 text-sm">
              {p.title} <span className="text-gray-400">· {p.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Suppression définitive */}
      <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-red-600">Supprimer ce profil</p>
        <p className="mt-2 text-sm text-red-700">
          Action définitive : le compte, ses projets, messages et documents seront supprimés. Impossible à annuler.
        </p>
        <form action={deleteProfile} className="mt-3 flex flex-col gap-2">
          <input type="hidden" name="userId" value={client.id} />
          <input type="hidden" name="returnTo" value={`/admin/clients/${client.id}`} />
          <input type="hidden" name="listPath" value="/admin/clients" />
          <label className="flex items-start gap-2 text-sm text-red-700">
            <input type="checkbox" required className="mt-1" />
            Je confirme vouloir supprimer définitivement ce profil.
          </label>
          <button
            type="submit"
            className="w-fit rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            Supprimer ce profil
          </button>
        </form>
      </div>
    </div>
  );
}
