import { createAdminClient } from "@/lib/supabase/admin";
import { logTimelineEvent } from "@/lib/projectTimeline";
import { sendPush } from "@/lib/notifications";
import { buildContractContent, formatClientContact } from "@/lib/projectContract";
import { checkAllDeliverablesUploaded, advanceProjectStatusFromPayment } from "@/lib/projectMilestones";
import crypto from "crypto";

// "Simuler un projet" (bouton onboarding, demande de Rose du 10/12/2026,
// recentré le 12/12/2026 : "oublie-moi la simulation des messages, les
// rendez-vous et tout ça... fais uniquement la simulation d'un démarrer en
// projet, jusqu'à la fin"). Plus de messagerie ni de rendez-vous : le
// professionnel clique sur le bouton, un projet démarre directement avec
// un client fictif, et il apprend le vrai parcours d'un projet (remplir
// l'échéancier, signer le contrat, déposer les livrables) en réagissant
// aux actions automatiques du client fictif (cf. startSimulationProject,
// onSimulationScheduleSubmitted, onSimulationDeliverablesUpdated
// ci-dessous). Toujours étiqueté "Simulation" côté UI (projects.is_simulation),
// jamais confondu avec un vrai projet ni un vrai paiement.
//
// Le client fictif est une identité IA fixe et réutilisée pour tout le
// monde (profiles.is_simulation_bot = true), créée une seule fois à la
// demande (comme les professionnels de test de
// app/admin/testers/actions.js, même mécanisme : un vrai auth.users, créé
// via l'API admin, pour respecter la contrainte profiles -> auth.users).
const CLIENT_BOT_NAME = "Awa Touré";

async function findClientBot(admin) {
  const { data } = await admin
    .from("profiles")
    .select("id")
    .eq("is_simulation_bot", true)
    .eq("role", "client")
    .maybeSingle();
  return data?.id || null;
}

async function createClientBot(admin) {
  const suffix = crypto.randomBytes(4).toString("hex");
  const email = `simulation.client.${suffix}@tc-immo-simulation.local`;
  const password = crypto.randomBytes(18).toString("base64url");
  const phone = `+225${String(Math.floor(1000000000 + Math.random() * 8999999999)).slice(0, 10)}`;

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: CLIENT_BOT_NAME, role: "client", phone, country: "Côte d'Ivoire" },
  });

  if (error || !created?.user) {
    throw new Error(error?.message || "Impossible de créer l'identité IA de simulation.");
  }

  const { error: flagError } = await admin
    .from("profiles")
    .update({ approval_status: "approved", is_simulation_bot: true })
    .eq("id", created.user.id);

  if (flagError) {
    // Un autre appel concurrent a gagné la course (index unique "un seul
    // bot client de simulation") : on supprime ce compte en trop plutôt
    // que de laisser un auth.users orphelin, et on retombe sur le bot
    // existant.
    await admin.auth.admin.deleteUser(created.user.id);
    const existing = await findClientBot(admin);
    if (existing) return existing;
    throw new Error(flagError.message);
  }

  return created.user.id;
}

// Retourne l'id du client fictif, en le créant si besoin (premier clic
// sur "Simuler un projet" sur toute la plateforme).
export async function getOrCreateSimulationClientBot() {
  const admin = createAdminClient();
  const existing = await findClientBot(admin);
  if (existing) return existing;
  return createClientBot(admin);
}

// Réaction au clic du PROFESSIONNEL sur "Appeler pour faire le point" dans
// une simulation : il n'y a personne en face pour décrocher et confirmer un
// vrai rendez-vous (le bot-client ne se connecte jamais), donc le rendez-vous
// fictif est créé déjà "completed", directement, sans passer par la prise de
// créneau/confirmation habituelle — ce qui débloque aussitôt la validation de
// l'étape. Demande de Rose du 14/12/2026 : "une fois qu'il a fini de prendre
// un rendez-vous fictif, ça soit validé automatiquement".
export async function completeSimulationCall({ projectId, artisanId, milestoneId }) {
  const admin = createAdminClient();

  const { data: project } = await admin
    .from("projects")
    .select("id, client_id, artisan_id, is_simulation")
    .eq("id", projectId)
    .single();

  // Double vérification (en plus de celle faite par l'action appelante) :
  // jamais pour un vrai projet, et jamais pour un autre professionnel que
  // celui du projet.
  if (!project || !project.is_simulation || project.artisan_id !== artisanId) return null;

  const { data: existing } = await admin
    .from("appointments")
    .select("id")
    .eq("milestone_id", milestoneId)
    .neq("status", "cancelled")
    .limit(1)
    .maybeSingle();
  if (existing) return existing.id;

  const { data: appointment } = await admin
    .from("appointments")
    .insert({
      project_id: projectId,
      client_id: project.client_id,
      artisan_id: artisanId,
      milestone_id: milestoneId,
      scheduled_at: new Date().toISOString(),
      status: "completed",
      is_required: true,
      is_simulation: true,
      proposed_by: project.client_id,
      notes: "Rendez-vous fictif (simulation), validé automatiquement.",
    })
    .select("id")
    .single();

  return appointment?.id || null;
}

// Déclenchée directement par le bouton "Simuler un projet" (demande de
// Rose du 12/12/2026 : "oublie-moi la simulation des messages, les
// rendez-vous et tout ça... fais uniquement la simulation d'un démarrer
// en projet" — plus de conversation ni de rendez-vous, la simulation
// commence directement au démarrage du projet). Idempotent : si une
// simulation déjà en cours (pas encore "released") existe pour ce
// couple client-bot / professionnel, on la retrouve au lieu d'en créer
// une seconde — permet de recliquer le bouton pour reprendre là où on
// en était.
export async function startSimulationProject({ clientId, artisanId }) {
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("projects")
    .select("id")
    .eq("client_id", clientId)
    .eq("artisan_id", artisanId)
    .eq("is_simulation", true)
    .neq("status", "released")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) return { projectId: existing.id, created: false };

  const { data: project, error } = await admin
    .from("projects")
    .insert({
      client_id: clientId,
      artisan_id: artisanId,
      title: "Projet de simulation",
      description:
        "Projet créé par le bouton \"Simuler un projet\", à titre d'entraînement : remplis l'échéancier comme pour un vrai projet.",
      amount: 0,
      currency: "XOF",
      status: "pending_schedule",
      terrain_location: "Abidjan",
      terrain_document_type: "Attestation villageoise",
      terrain_reference_number: "SIMULATION",
      terrain_area: "500",
      terrain_notes: "Terrain fictif, généré pour la simulation.",
      is_simulation: true,
    })
    .select("id")
    .single();

  if (error || !project) return null;
  const projectId = project.id;

  await logTimelineEvent(admin, {
    projectId,
    eventType: "project_started",
    title: "Projet démarré (simulation)",
    actorId: clientId,
  });
  await sendPush(
    artisanId,
    "Nouvelle demande de projet (simulation)",
    "Remplis l'échéancier de paiement pour continuer — projet d'entraînement, aucun vrai paiement.",
    `/projects/${projectId}/schedule`
  );

  return { projectId, created: true };
}

// Réaction automatique du bot-client quand le PROFESSIONNEL (le vrai
// utilisateur, pas l'IA) soumet son échéancier via submitMilestoneSchedule
// (app/projects/actions.js). Appelée depuis cette action, après qu'elle a
// mis le projet en "pending_client_review" — jamais depuis la
// conversation : c'est le coeur de la demande de Rose du 11/12/2026 ("le
// professionnel reçoit une notification, il est censé remplir [lui-même]").
//
// Pour montrer aussi le parcours "le client demande des modifications" :
// à la toute première soumission, le bot-client renvoie une demande de
// modification (comme requestMilestoneChanges) ; à la soumission
// suivante, il valide, génère le contrat et signe immédiatement en tant
// que client (comme validateMilestoneSchedule puis la moitié "client" de
// signContract).
//
// Utilise son propre client admin (jamais le `supabase` de l'appelant) :
// l'action réelle qui déclenche ce hook tourne dans la session du
// PROFESSIONNEL, qui n'a pas le droit, via la RLS normale, de faire les
// actions du CLIENT (valider l'échéancier, signer) — exactement comme le
// reste de la simulation (bots sans session propre).
export async function onSimulationScheduleSubmitted({ projectId }) {
  const admin = createAdminClient();
  const { data: project } = await admin
    .from("projects")
    .select("id, client_id, artisan_id, title, description, amount, currency, status, is_simulation")
    .eq("id", projectId)
    .single();

  if (!project || !project.is_simulation) return;
  if (project.status !== "pending_client_review") return;

  const { data: clientProfile } = await admin
    .from("profiles")
    .select("full_name, is_simulation_bot, phone, city, country, home_address_text")
    .eq("id", project.client_id)
    .single();
  if (!clientProfile?.is_simulation_bot) return;

  // submitMilestoneSchedule remet milestone_feedback_requested_at à null à
  // CHAQUE soumission (y compris la resoumission) : on ne peut donc pas
  // s'appuyer sur ce champ pour savoir si on en est à la 1re ou à la 2e
  // fois. On regarde plutôt l'historique du projet (project_timeline_events,
  // jamais réinitialisé) pour savoir si une modification a déjà été
  // demandée une première fois.
  const { data: priorFeedback } = await admin
    .from("project_timeline_events")
    .select("id")
    .eq("project_id", projectId)
    .eq("event_type", "milestone_feedback_requested")
    .limit(1)
    .maybeSingle();

  // 1re soumission : demande une modification, pour montrer ce parcours.
  if (!priorFeedback) {
    await admin
      .from("projects")
      .update({
        status: "pending_schedule",
        milestone_feedback_note:
          "Merci pour l'échéancier. Pourriez-vous revoir légèrement la répartition pour que la première étape couvre bien les études avant le démarrage des travaux ?",
        milestone_feedback_requested_at: new Date().toISOString(),
      })
      .eq("id", projectId);
    await logTimelineEvent(admin, {
      projectId,
      eventType: "milestone_feedback_requested",
      title: "Modifications demandées (simulation)",
      actorId: project.client_id,
    });
    await sendPush(
      project.artisan_id,
      "Modification demandée (simulation)",
      "Le client a demandé une modification de l'échéancier — projet d'entraînement.",
      `/projects/${projectId}/schedule`
    );
    return;
  }

  // Soumission suivante : valide, génère le contrat, signe comme client.
  const { data: milestoneRows } = await admin
    .from("project_milestones")
    .select("title, payment_percentage, amount")
    .eq("project_id", projectId)
    .eq("artisan_id", project.artisan_id)
    .order("order_index", { ascending: true });

  const { data: artisanData } = await admin
    .from("artisan_profiles")
    .select("trade, profiles ( full_name )")
    .eq("id", project.artisan_id)
    .single();

  const contractContent = buildContractContent({
    clientName: clientProfile?.full_name,
    clientContact: formatClientContact(clientProfile || {}),
    artisanName: artisanData?.profiles?.full_name,
    trade: artisanData?.trade,
    title: project.title,
    description: project.description,
    amount: project.amount,
    currency: project.currency,
    milestoneRows: milestoneRows || [],
  });

  const { data: contract } = await admin
    .from("contracts")
    .insert({
      project_id: projectId,
      artisan_id: project.artisan_id,
      content: contractContent,
      client_signed_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  await admin.from("projects").update({ status: "pending_contract_signature" }).eq("id", projectId);
  await logTimelineEvent(admin, {
    projectId,
    eventType: "contract_ready",
    title: "Contrat prêt, signé par le client (simulation)",
    actorId: project.client_id,
  });
  if (contract) {
    await sendPush(
      project.artisan_id,
      "Contrat prêt à signer (simulation)",
      "L'échéancier est validé et le client a signé — à votre tour de signer le contrat.",
      `/projects/${projectId}/contract/${project.artisan_id}`
    );
  }
}

// Réaction automatique du bot-client une fois que le PROFESSIONNEL a
// déposé tous les livrables attendus pour une étape (appelée depuis
// uploadDeliverable, app/projects/milestones-actions.js, après la boucle
// de revue IA). Si tout est déposé, confirme le virement comme le ferait
// un vrai client via releasePayment — jamais un vrai paiement
// (is_simulation reste true partout).
// Comme onSimulationScheduleSubmitted : son propre client admin (l'action
// réelle tourne dans la session du professionnel, qui n'a normalement pas
// le droit de confirmer un virement à la place du client).
export async function onSimulationDeliverablesUpdated({ projectId, milestoneId }) {
  const admin = createAdminClient();
  const { data: project } = await admin
    .from("projects")
    .select("id, client_id, is_simulation, clientProfile:profiles!projects_client_id_fkey(is_simulation_bot)")
    .eq("id", projectId)
    .single();

  if (!project || !project.is_simulation || !project.clientProfile?.is_simulation_bot) return;

  const { data: milestone } = await admin
    .from("project_milestones")
    .select("id, title, paid_at")
    .eq("id", milestoneId)
    .single();
  if (!milestone || milestone.paid_at) return;

  const allUploaded = await checkAllDeliverablesUploaded(admin, milestoneId);
  if (!allUploaded) return;

  const paidAt = new Date().toISOString();
  await admin.from("project_milestones").update({ paid_at: paidAt }).eq("id", milestoneId);
  // Comme releasePayment : si cette étape a été répartie avec d'autres
  // intervenants (parent_milestone_id les pointant vers celle-ci), leur
  // part est débloquée en même temps.
  await admin.from("project_milestones").update({ paid_at: paidAt }).eq("parent_milestone_id", milestoneId);
  await logTimelineEvent(admin, {
    projectId,
    eventType: "payment_made",
    title: `Virement confirmé (simulation) : ${milestone.title}`,
    actorId: project.client_id,
  });

  await advanceProjectStatusFromPayment(admin, projectId);

}
