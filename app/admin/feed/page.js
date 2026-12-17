import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/AdminNav";

// Fil d'activité admin : tout ce qui se passe sur la plateforme
// (inscriptions, messages envoyés par un client, projets démarrés, contrats
// avec les professionnels), pour que Rose puisse relancer sans avoir à
// recouper plusieurs pages. Demande du 17/12/2026.
//
// Pas de table dédiée : on recompose le fil à partir des tables sources
// (profiles, messages/conversations, projects, contracts), en excluant les
// comptes de test/simulation/admin, puis on trie par date décroissante.

const TYPE_LABELS = {
  signup_client: "Nouveau client inscrit",
  signup_artisan: "Nouveau professionnel inscrit",
  message: "Message envoyé par un client",
  project: "Nouveau projet démarré",
  contract_pending: "Contrat prêt à signer",
  contract_signed: "Contrat signé par le professionnel",
};

const TYPE_COLORS = {
  signup_client: "bg-forest",
  signup_artisan: "bg-brand",
  message: "bg-gold",
  project: "bg-ink",
  contract_pending: "bg-brand",
  contract_signed: "bg-forest",
};

function messageLabel(m) {
  if (m.content) return `« ${m.content.length > 90 ? `${m.content.slice(0, 90)}…` : m.content} »`;
  if (m.audio_url) return "(message vocal)";
  if (m.document_url) return "(document envoyé)";
  if (m.video_link) return "(proposition de rendez-vous visio)";
  return "(message)";
}

export default async function AdminFeedPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: myProfile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!myProfile?.is_admin) redirect("/dashboard");

  const [{ data: signupRows }, { data: messageRows }, { data: projectRows }, { data: contractRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, city, country, created_at, is_test_bot, is_tester, is_simulation_bot, is_admin")
      .order("created_at", { ascending: false })
      .limit(80),
    supabase
      .from("messages")
      .select("id, content, audio_url, document_url, video_link, sender_id, created_at, conversation:conversation_id ( id, client_id, artisan_id, is_simulation )")
      .order("created_at", { ascending: false })
      .limit(120),
    supabase
      .from("projects")
      .select("id, title, created_at, client_id, artisan_id, is_simulation")
      .order("created_at", { ascending: false })
      .limit(80),
    supabase
      .from("contracts")
      .select("id, project_id, artisan_id, created_at, artisan_signed_at")
      .order("created_at", { ascending: false })
      .limit(80),
  ]);

  const signups = (signupRows || []).filter((p) => !p.is_test_bot && !p.is_tester && !p.is_simulation_bot && !p.is_admin);
  const clientMessages = (messageRows || []).filter(
    (m) => m.conversation && !m.conversation.is_simulation && m.sender_id === m.conversation.client_id
  );
  const projectsStarted = (projectRows || []).filter((p) => !p.is_simulation);
  const contracts = contractRows || [];

  // Les projets des contrats ne sont pas forcément dans projectRows (limite
  // de 80) : on va chercher ceux qui manquent pour ne jamais afficher un
  // contrat sans le nom du projet.
  const projectsById = Object.fromEntries((projectRows || []).map((p) => [p.id, p]));
  const missingProjectIds = contracts.map((c) => c.project_id).filter((id) => id && !projectsById[id]);
  if (missingProjectIds.length > 0) {
    const { data: extraProjects } = await supabase
      .from("projects")
      .select("id, title, client_id, artisan_id, is_simulation")
      .in("id", missingProjectIds);
    (extraProjects || []).forEach((p) => (projectsById[p.id] = p));
  }

  // Un seul aller-retour pour tous les noms (clients, professionnels) dont
  // on a besoin mais qu'on n'a pas déjà via signupRows.
  const neededIds = new Set();
  clientMessages.forEach((m) => {
    neededIds.add(m.conversation.client_id);
    neededIds.add(m.conversation.artisan_id);
  });
  projectsStarted.forEach((p) => {
    neededIds.add(p.client_id);
    neededIds.add(p.artisan_id);
  });
  contracts.forEach((c) => {
    neededIds.add(c.artisan_id);
    const p = projectsById[c.project_id];
    if (p) neededIds.add(p.client_id);
  });
  const knownIds = new Set((signupRows || []).map((p) => p.id));
  const idsToFetch = [...neededIds].filter((id) => id && !knownIds.has(id));

  const namesById = Object.fromEntries((signupRows || []).map((p) => [p.id, p.full_name]));
  if (idsToFetch.length > 0) {
    const { data: extraProfiles } = await supabase.from("profiles").select("id, full_name").in("id", idsToFetch);
    (extraProfiles || []).forEach((p) => (namesById[p.id] = p.full_name));
  }
  const nameFor = (id) => namesById[id] || "Compte supprimé";

  const events = [];

  signups.forEach((p) => {
    events.push({
      id: `signup-${p.id}`,
      type: p.role === "artisan" ? "signup_artisan" : "signup_client",
      at: p.created_at,
      subtitle: `${p.full_name} — ${p.city || "ville non renseignée"}${p.country ? `, ${p.country}` : ""}`,
      href: p.role === "artisan" ? `/admin/artisans/${p.id}` : `/admin/clients/${p.id}`,
    });
  });

  clientMessages.forEach((m) => {
    events.push({
      id: `message-${m.id}`,
      type: "message",
      at: m.created_at,
      subtitle: `${nameFor(m.conversation.client_id)} → ${nameFor(m.conversation.artisan_id)} : ${messageLabel(m)}`,
      href: `/admin/clients/${m.conversation.client_id}`,
    });
  });

  projectsStarted.forEach((p) => {
    events.push({
      id: `project-${p.id}`,
      type: "project",
      at: p.created_at,
      subtitle: `${p.title} — ${nameFor(p.client_id)} → ${nameFor(p.artisan_id)}`,
      href: `/projects/${p.id}`,
    });
  });

  contracts.forEach((c) => {
    const project = projectsById[c.project_id];
    if (!project || project.is_simulation) return;
    const subtitle = `${project.title || "Projet"} — ${nameFor(c.artisan_id)}`;
    events.push({
      id: `contract-created-${c.id}`,
      type: "contract_pending",
      at: c.created_at,
      subtitle,
      href: `/projects/${c.project_id}/contract/${c.artisan_id}`,
    });
    if (c.artisan_signed_at) {
      events.push({
        id: `contract-signed-${c.id}`,
        type: "contract_signed",
        at: c.artisan_signed_at,
        subtitle,
        href: `/projects/${c.project_id}/contract/${c.artisan_id}`,
      });
    }
  });

  events.sort((a, b) => new Date(b.at) - new Date(a.at));
  const feed = events.slice(0, 100);

  const pendingSignatures = contracts.filter((c) => !c.artisan_signed_at && projectsById[c.project_id] && !projectsById[c.project_id].is_simulation);

  return (
    <div>
      <AdminNav current="/admin/feed" />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold text-ink">Activité en direct</h1>
        <p className="mt-1 text-sm text-gray-500">
          Inscriptions, messages des clients, projets démarrés et contrats avec les professionnels, dans l'ordre.
        </p>

        {pendingSignatures.length > 0 && (
          <div className="mt-4 rounded-lg bg-brand/10 p-3 text-sm text-brand-dark">
            <span className="font-bold">{pendingSignatures.length}</span> contrat{pendingSignatures.length > 1 ? "s" : ""} en attente de signature du professionnel.
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {feed.length === 0 && <p className="text-sm text-gray-500">Rien à afficher pour le moment.</p>}
          {feed.map((e) => (
            <a key={e.id} href={e.href} className="block rounded-lg bg-white shadow-card p-3 text-sm hover:bg-gray-50">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${TYPE_COLORS[e.type]}`} />
                <p className="font-bold text-ink">{TYPE_LABELS[e.type]}</p>
              </div>
              <p className="mt-0.5 pl-4 text-xs text-gray-600">{e.subtitle}</p>
              <p className="mt-1 pl-4 text-xs text-gray-400">{new Date(e.at).toLocaleString("fr-FR")}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
