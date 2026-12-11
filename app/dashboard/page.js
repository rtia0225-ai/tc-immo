import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "../auth/actions";
import { translateStatus } from "@/lib/statusLabels";
import ProjectTimeline from "@/components/ProjectTimeline";
import { bookInterviewSlot } from "../admin/interviewActions";
import { requestPlatformNotification } from "../interet/actions";
import DeleteProjectButton from "@/components/DeleteProjectButton";
import OnboardingTutorial from "@/components/OnboardingTutorial";
import { firstNameOnly } from "@/lib/displayName";
import { startSimulation } from "../simulation/actions";

const CLIENT_TABS = [
  { key: "projets", label: "Mes projets" },
  { key: "paiements", label: "Paiements" },
  { key: "messagerie", label: "Messagerie" },
  { key: "documents", label: "Documents" },
];

// Même mécanique d'onglets pour l'espace professionnel, pour que les deux
// interfaces se comportent pareil (tout sur la même page, pas de plaquettes
// colorées qui renvoient vers d'autres pages).
const ARTISAN_TABS = [
  { key: "projets", label: "Mes projets" },
  { key: "revenus", label: "Revenus" },
  { key: "rendezvous", label: "Rendez-vous" },
  { key: "messagerie", label: "Messagerie" },
];

export default async function DashboardPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const activeTab = searchParams?.tab || "projets";

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, created_at, approval_status, is_admin, is_tester, has_seen_onboarding")
    .eq("id", user.id)
    .single();
  const isArtisan = profile?.role === "artisan";
  const isAdmin = !!profile?.is_admin;
  const isTester = !!profile?.is_tester;

  // La validation manuelle ne concerne que les professionnels (artisans).
  // Le client accède directement à son espace ; il devra simplement
  // fournir une pièce d'identité au moment de démarrer un projet.
  if (isArtisan && profile?.approval_status !== "approved") {
    let artisanTrade = null;
    let interviewBooking = null;
    let availableSlots = [];

    if (isArtisan) {
      const { data: artisan } = await supabase
        .from("artisan_profiles")
        .select("trade")
        .eq("id", user.id)
        .single();
      artisanTrade = artisan?.trade;
    }

    const requiresInterview = isArtisan && artisanTrade !== "Maçonnerie";

    if (requiresInterview) {
      const { data: booking } = await supabase
        .from("interview_bookings")
        .select("slot:slot_id ( date, start_time, end_time )")
        .eq("applicant_id", user.id)
        .maybeSingle();
      interviewBooking = booking;

      if (!interviewBooking) {
        const today = new Date().toISOString().slice(0, 10);
        const { data: slots } = await supabase
          .from("interview_slots")
          .select("*")
          .eq("is_booked", false)
          .gte("date", today)
          .order("date", { ascending: true })
          .order("start_time", { ascending: true });
        availableSlots = slots || [];
      }
    }

    const slotsByDate = availableSlots.reduce((acc, s) => {
      acc[s.date] = acc[s.date] || [];
      acc[s.date].push(s);
      return acc;
    }, {});

    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-heading text-xl font-bold text-ink">
          {profile?.approval_status === "rejected" ? "Inscription refusée" : "Dernière étape avant votre accès"}
        </h1>

        {profile?.approval_status === "rejected" ? (
          <p className="mt-3 text-sm text-gray-600">
            Nous ne pouvons pas donner suite à votre inscription pour le moment. Contactez-nous directement si vous pensez qu'il s'agit d'une erreur.
          </p>
        ) : !requiresInterview ? (
          <p className="mt-3 text-sm text-gray-600">
            Merci pour votre inscription ! Votre compte sera activé très prochainement. Vous recevrez une notification dès que ce sera fait.
          </p>
        ) : interviewBooking ? (
          <p className="mt-3 text-sm text-gray-600">
            Merci pour votre inscription ! Votre entretien est prévu le{" "}
            <strong className="text-ink">
              {new Date(interviewBooking.slot.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
              {" "}à {interviewBooking.slot.start_time.slice(0, 5)}
            </strong>
            . Votre profil sera activé juste après.
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-gray-600">
              Pour continuer, un échange avec notre équipe est nécessaire. Réservez directement un créneau sur l'agenda ci-dessous.
            </p>

            <a
              href="https://calendar.app.google/CcUhY8gztNhNT9c3A"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-card hover:bg-brand-dark"
            >
              Réserver un créneau sur l'agenda →
            </a>

            {searchParams?.error && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
            )}
            {Object.keys(slotsByDate).length === 0 ? null : (
              <>
                <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Ou choisissez un créneau ci-dessous
                </p>
              <div className="mt-4 flex flex-col gap-4 text-left">
                {Object.entries(slotsByDate).map(([date, daySlots]) => (
                  <div key={date}>
                    <p className="mb-2 text-sm font-bold text-ink">
                      {new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {daySlots.map((s) => (
                        <form key={s.id} action={bookInterviewSlot}>
                          <input type="hidden" name="slotId" value={s.id} />
                          <button
                            type="submit"
                            className="w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-ink hover:border-brand hover:bg-brand-light"
                          >
                            {s.start_time.slice(0, 5)}
                          </button>
                        </form>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              </>
            )}
          </>
        )}
      </div>
    );
  }

  // Les projets de simulation ("Simuler un projet") ne comptent jamais
  // dans les vrais chiffres du tableau de bord (projets en cours,
  // avancement...).
  const { data: projects } = await supabase
    .from("projects")
    .select("id, title, status, amount, currency, created_at, artisan_id")
    .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`)
    .eq("is_simulation", false)
    .order("created_at", { ascending: false });

  // Un artisan ajouté comme participant (pas artisan principal) doit aussi
  // voir les projets où il intervient.
  let participantProjects = [];
  if (isArtisan) {
    const { data: myParticipations } = await supabase
      .from("project_participants")
      .select("project_id")
      .eq("artisan_id", user.id);

    const participantProjectIds = (myParticipations || []).map((p) => p.project_id);
    if (participantProjectIds.length > 0) {
      const { data } = await supabase
        .from("projects")
        .select("id, title, status, amount, currency, created_at, artisan_id")
        .in("id", participantProjectIds)
        .eq("is_simulation", false);
      participantProjects = data || [];
    }
  }

  const allProjects = [
    ...(projects || []),
    ...participantProjects.filter((p) => !(projects || []).some((existing) => existing.id === p.id)),
  ];

  // Chantiers où CE professionnel est déclaré comme chef de chantier
  // délégué par un architecte (suivi de chantier) : il n'est ni l'artisan
  // principal ni un participant classique, donc on ne les mélange pas à
  // allProjects — il ne remplit que l'échéancier d'exécution, pas tout le
  // reste du projet. Cf. consigne Rose du 2026-11-25.
  let delegatedExecutionProjects = [];
  if (isArtisan) {
    const { data } = await supabase
      .from("projects")
      .select("id, title, status")
      .eq("architect_site_manager_id", user.id);
    delegatedExecutionProjects = data || [];
  }

  const activeProject = allProjects.find(
    (p) => p.status !== "released" && p.status !== "cancelled"
  );

  let milestones = [];
  if (activeProject) {
    let milestonesQuery = supabase
      .from("project_milestones")
      .select("*")
      .eq("project_id", activeProject.id)
      .order("order_index", { ascending: true });

    if (isArtisan) {
      // Un artisan ne voit ici que SES PROPRES étapes (pas celles des
      // autres professionnels du même projet).
      milestonesQuery = milestonesQuery.eq("artisan_id", user.id);
    } else {
      // Le client voit l'avancement de TOUS les professionnels du projet
      // (le principal + les participants ajoutés), pas seulement du
      // principal — sinon le pourcentage affiché est faux dès qu'il y a
      // plusieurs intervenants.
      const { data: activeProjectParticipants } = await supabase
        .from("project_participants")
        .select("artisan_id")
        .eq("project_id", activeProject.id);
      const projectArtisanIds = [
        activeProject.artisan_id,
        ...(activeProjectParticipants || []).map((p) => p.artisan_id),
      ];
      milestonesQuery = milestonesQuery.in("artisan_id", projectArtisanIds);
    }

    const { data } = await milestonesQuery;
    milestones = data || [];
  }

  const projetsEnCours = (allProjects || []).filter(
    (p) => p.status !== "released" && p.status !== "cancelled"
  ).length;
  const etapesValidees = milestones.filter((m) => m.is_completed).length;
  const totalEtapes = milestones.length;
  const avancement = totalEtapes > 0 ? Math.round((etapesValidees / totalEtapes) * 100) : 0;

  // Onglet Messagerie (client et professionnel, même mécanique)
  let conversations = [];
  if (activeTab === "messagerie") {
    const { data } = await supabase
      .from("conversations")
      .select(
        `id, created_at,
         client:client_id ( full_name ),
         artisan:artisan_id ( trade, profiles ( full_name ) )`
      )
      .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`)
      .order("created_at", { ascending: false });
    conversations = data || [];

    // Nombre de messages non lus PAR conversation (demande de Rose du
    // 11/12/2026 : ne pas confondre avec la pastille de l'onglet, qui
    // compte des conversations, pas des messages).
    if (conversations.length > 0) {
      const { data: unreadRows } = await supabase
        .from("messages")
        .select("conversation_id")
        .in("conversation_id", conversations.map((c) => c.id))
        .neq("sender_id", user.id)
        .is("read_at", null);
      const unreadByConversation = {};
      (unreadRows || []).forEach((m) => {
        unreadByConversation[m.conversation_id] = (unreadByConversation[m.conversation_id] || 0) + 1;
      });
      conversations = conversations.map((c) => ({ ...c, unreadCount: unreadByConversation[c.id] || 0 }));
    }
  }

  // Onglet Rendez-vous (professionnel)
  let appointments = [];
  if (isArtisan && activeTab === "rendezvous") {
    const { data } = await supabase
      .from("appointments")
      .select("id, scheduled_at, status, client:client_id ( full_name )")
      .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`)
      .order("scheduled_at", { ascending: true });
    appointments = data || [];
  }

  // Pastilles de notification sur les onglets
  let unreadCount = 0;
  let upcomingCount = 0;
  if (isArtisan) {
    const { data: myConversations } = await supabase
      .from("conversations")
      .select("id")
      .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`);
    const conversationIds = (myConversations || []).map((c) => c.id);

    if (conversationIds.length > 0) {
      // Pastille de l'onglet = nombre de CONVERSATIONS avec au moins un
      // message non lu, pas le nombre total de messages non lus (demande
      // de Rose du 11/12/2026 : une conversation = 1, même si elle
      // contient plusieurs messages non lus).
      const { data: unreadMessages } = await supabase
        .from("messages")
        .select("conversation_id")
        .in("conversation_id", conversationIds)
        .neq("sender_id", user.id)
        .is("read_at", null);
      unreadCount = new Set((unreadMessages || []).map((m) => m.conversation_id)).size;
    }

    const { count: apptCount } = await supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`)
      .in("status", ["proposed", "confirmed"])
      .gte("scheduled_at", new Date().toISOString());
    upcomingCount = apptCount || 0;
  }

  // Le temps que la plateforme ouvre, un client (pas un testeur) peut
  // activer une notification directement depuis son espace, sans avoir
  // à recliquer sur "Contacter" une fiche pro.
  let alreadyRequestedNotification = false;
  if (!isArtisan && !isTester && !isAdmin) {
    const { data: existingNotifyRequest } = await supabase
      .from("client_activity_events")
      .select("id")
      .eq("user_id", user.id)
      .eq("event_type", "platform_notify_me")
      .limit(1)
      .maybeSingle();
    alreadyRequestedNotification = !!existingNotifyRequest;
  }

  return (
    <div className="mx-auto max-w-6xl bg-[#F8F6F1] px-4 py-8">
      {!profile?.has_seen_onboarding && <OnboardingTutorial isArtisan={isArtisan} />}

      {/* Bandeau d'accueil */}
      <div data-tour="welcome" className="rounded-lg bg-forest p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand font-heading font-bold">
              {profile?.full_name?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-heading font-bold">Bonjour, {profile?.full_name}</p>
              <p className="text-xs text-white/70">Compte {isArtisan ? "professionnel" : "client"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={isArtisan ? "/dashboard/infos" : "/dashboard/profile"}
              data-tour="mes-infos"
              className="text-xs text-white/80 underline hover:text-white"
            >
              Mes infos
            </Link>
            {isArtisan && (
              <Link
                href="/dashboard/profile"
                data-tour="mon-profil"
                className="text-xs text-white/80 underline hover:text-white"
              >
                Mon profil
              </Link>
            )}
            <form action={logout}>
              <button className="text-xs text-white/70 hover:text-white">Déconnexion</button>
            </form>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 divide-x divide-white/20 border-t border-white/20 pt-4 text-center">
          <div>
            <p className="font-heading text-xl font-bold">{projetsEnCours}</p>
            <p className="text-[11px] text-white/70">Projet en cours</p>
          </div>
          <div>
            <p className="font-heading text-xl font-bold">{avancement}%</p>
            <p className="text-[11px] text-white/70">Avancement</p>
          </div>
          <div>
            <p className="font-heading text-xl font-bold">{etapesValidees}/{totalEtapes}</p>
            <p className="text-[11px] text-white/70">Étapes validées</p>
          </div>
        </div>
      </div>

      {isArtisan && (
        <form action={startSimulation} className="mt-4">
          <button
            type="submit"
            className="rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink hover:brightness-95"
          >
            🧪 Simuler un projet
          </button>
        </form>
      )}

      {!isArtisan && !isTester && !isAdmin && (
        <div className="mt-4">
          {alreadyRequestedNotification || searchParams?.notified === "1" ? (
            <p className="text-xs text-gray-500">🔔 Notification d'ouverture activée.</p>
          ) : (
            <form action={requestPlatformNotification}>
              <input type="hidden" name="returnTo" value="/dashboard" />
              <button type="submit" className="text-xs font-semibold text-brand hover:underline">
                🔔 Activer la notification d'ouverture
              </button>
            </form>
          )}
        </div>
      )}

      {/* Onglets, identiques dans leur fonctionnement pour le client et le
          professionnel : tout reste sur la même page, rien ne renvoie vers
          une autre page. */}
      <div data-tour="tabs" className="mt-6 flex gap-6 border-b border-gray-200 text-sm font-medium">
        {(isArtisan ? ARTISAN_TABS : CLIENT_TABS).map((tab) => {
          const badgeCount = isArtisan && tab.key === "messagerie" ? unreadCount : isArtisan && tab.key === "rendezvous" ? upcomingCount : 0;
          return (
            <Link
              key={tab.key}
              href={`/dashboard?tab=${tab.key}`}
              className={`-mb-px flex items-center gap-1.5 border-b-2 pb-2 ${
                activeTab === tab.key ? "border-brand text-brand" : "border-transparent text-gray-500"
              }`}
            >
              {tab.label}
              {badgeCount > 0 && (
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">{badgeCount}</span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="py-6">
        {activeTab === "projets" && (
          <>
            {isArtisan && (
              <div className="mb-4">
                {activeProject ? (
                  <div className="rounded-lg bg-white p-5 shadow-card">
                    <p className="font-heading font-bold">{activeProject.title}</p>

                    <div className="mt-4">
                      <ProjectTimeline
                        projectId={activeProject.id}
                        milestones={milestones}
                        isArtisan={true}
                        currency={activeProject.currency}
                      />
                    </div>

                    <Link
                      href={`/projects/${activeProject.id}`}
                      className="mt-4 block rounded-lg bg-forest py-2 text-center text-xs font-semibold text-white hover:bg-forest-dark"
                    >
                      Ouvrir le projet (documents, messagerie)
                    </Link>
                  </div>
                ) : (
                  <p className="text-gray-500">Aucun projet en cours pour le moment.</p>
                )}
              </div>
            )}

            {delegatedExecutionProjects.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                  Suivi de chantier délégué par un architecte
                </p>
                <div className="flex flex-col gap-3">
                  {delegatedExecutionProjects.map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.id}/execution-schedule`}
                      className="flex items-center justify-between rounded-lg bg-white p-4 shadow-card hover:shadow-md"
                    >
                      <div>
                        <p className="font-heading font-bold text-ink">{p.title}</p>
                        <p className="mt-0.5 text-xs text-gray-500">{translateStatus(p.status)}</p>
                      </div>
                      <span className="text-brand">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {!allProjects || allProjects.length === 0 ? (
              !isArtisan && <p className="text-gray-500">Aucun projet pour le moment.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {(isArtisan ? allProjects : projects).map((p) => (
                  <div key={p.id} className="flex items-center gap-1 rounded-lg bg-white p-4 shadow-card hover:shadow-md">
                    <Link href={`/projects/${p.id}`} className="flex flex-1 items-center justify-between">
                      <div>
                        <p className="font-heading font-bold text-ink">{p.title}</p>
                        <p className="mt-0.5 text-xs text-gray-500">{translateStatus(p.status)}</p>
                      </div>
                      <span className="text-brand">→</span>
                    </Link>
                    {isAdmin && <DeleteProjectButton projectId={p.id} projectTitle={p.title} />}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {(activeTab === "paiements" || activeTab === "revenus") && (
          <div className="flex flex-col gap-2">
            {isArtisan && (
              <Link href="/revenus" className="mb-1 self-start text-xs font-semibold text-brand hover:underline">
                Voir le détail de mes revenus →
              </Link>
            )}
            {!projects || projects.length === 0 ? (
              <p className="text-gray-500">Aucun paiement pour le moment.</p>
            ) : (
              projects.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-white p-3 text-sm shadow-card">
                  <span>{p.title}</span>
                  <span className="font-medium">{p.amount} {p.currency}, {translateStatus(p.status)}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "rendezvous" && (
          <div className="flex flex-col gap-2">
            <Link href="/dashboard/availability" className="mb-1 self-start text-xs font-semibold text-brand hover:underline">
              Gérer mes disponibilités →
            </Link>
            {appointments.length === 0 ? (
              <p className="text-gray-500">Aucun rendez-vous pour le moment.</p>
            ) : (
              appointments.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg bg-white p-3 text-sm shadow-card">
                  <span>{a.client?.full_name}</span>
                  <span className="text-gray-500">
                    {new Date(a.scheduled_at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "messagerie" && (
          <div className="flex flex-col gap-2">
            {conversations.length === 0 ? (
              <p className="text-gray-500">Aucune conversation pour le moment.</p>
            ) : (
              conversations.map((c) => (
                <Link
                  key={c.id}
                  href={`/messages/${c.id}`}
                  className="flex items-center justify-between rounded-lg bg-white p-3 text-sm shadow-card hover:shadow-md"
                >
                  <span>
                    Conversation avec{" "}
                    {isArtisan
                      ? c.client?.full_name
                      : c.artisan?.profiles?.full_name
                        ? firstNameOnly(c.artisan.profiles.full_name)
                        : c.client?.full_name}
                  </span>
                  {c.unreadCount > 0 && (
                    <span className="ml-2 shrink-0 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </Link>
              ))
            )}
          </div>
        )}

        {activeTab === "documents" && (
          <p className="text-gray-500">
            Devis, plans et pièces liées à vos projets.
          </p>
        )}
      </div>

      <div className="mt-10 border-t border-gray-100 pt-4 text-center">
        <Link href="/dashboard/delete-account" className="text-xs text-gray-400 hover:text-red-600">
          Supprimer mon compte
        </Link>
      </div>
    </div>
  );
}
