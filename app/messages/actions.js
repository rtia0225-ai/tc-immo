"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { notifyNewMessage } from "@/lib/notifications";
import { containsPhoneNumber, containsEmailAddress, containsExternalPlatformMention, containsFullName } from "@/lib/phoneFilter";
import { firstNameOnly } from "@/lib/displayName";
import { generateSimulationReply, bookRealSlotForSimulation, startSimulationProject } from "@/lib/simulation";

export async function startConversation(formData) {
  const supabase = createClient();
  const artisanId = formData.get("artisanId");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  // Cherche une conversation existante (hors projet) entre ce client et cet artisan
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("client_id", user.id)
    .eq("artisan_id", artisanId)
    .is("project_id", null)
    .maybeSingle();

  if (existing) {
    redirect(`/messages/${existing.id}`);
  }

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({ client_id: user.id, artisan_id: artisanId })
    .select("id")
    .single();

  if (error) {
    return redirect(`/artisans?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/messages/${created.id}`);
}

export async function sendMessage(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  const content = formData.get("content")?.trim() || null;
  const documentUrl = formData.get("documentUrl") || null;
  const documentType = formData.get("documentType") || null;
  const documentBucket = formData.get("documentBucket") || "project-deliverables";

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || (!content && !documentUrl)) return;

  const { data: conversation } = await supabase
    .from("conversations")
    .select("project_id, client_id, artisan_id, is_simulation, simulation_project_id")
    .eq("id", conversationId)
    .single();

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("user_id, profile:user_id ( role )")
    .eq("conversation_id", conversationId);
  const participants = participantRows || [];

  // Le filtre anti-coordonnées ne s'applique qu'entre un client et un
  // professionnel : entre professionnels d'un même projet, ils ont le
  // droit de s'échanger leurs contacts si ça les arrange (cf. demande du
  // 2026-11). On ne lève cette interdiction que si AUCUN participant
  // n'est un client (tous sont artisans).
  const isBetweenProfessionals =
    !!conversation?.project_id &&
    participants.length > 0 &&
    participants.every((p) => p.profile?.role === "artisan");

  // Interdiction d'échanger des coordonnées dans les messages : numéro de
  // téléphone, réseau social externe (Facebook, WhatsApp...), ou son
  // propre nom complet (souvent utilisé pour être retrouvé ailleurs).
  // Les échanges doivent rester sur la plateforme — sauf entre
  // professionnels d'un même projet (voir plus haut).
  if (content && !isBetweenProfessionals) {
    const { data: senderProfile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    if (containsPhoneNumber(content)) {
      redirect(
        `/messages/${conversationId}?error=${encodeURIComponent(
          "Ton message contient un numéro de téléphone. Les échanges de coordonnées ne sont pas autorisés ici, utilise la messagerie ou les rendez-vous de la plateforme."
        )}`
      );
    }

    if (containsEmailAddress(content)) {
      redirect(
        `/messages/${conversationId}?error=${encodeURIComponent(
          "Ton message contient une adresse e-mail. Les échanges de coordonnées ne sont pas autorisés ici, utilise la messagerie ou les rendez-vous de la plateforme."
        )}`
      );
    }

    if (containsExternalPlatformMention(content)) {
      redirect(
        `/messages/${conversationId}?error=${encodeURIComponent(
          "Ton message mentionne un réseau social, une appli externe, ou le nom d'une entreprise/cabinet. Les échanges doivent rester sur la plateforme."
        )}`
      );
    }

    if (containsFullName(content, senderProfile?.full_name)) {
      redirect(
        `/messages/${conversationId}?error=${encodeURIComponent(
          "Merci de ne pas indiquer votre nom complet dans le message, les échanges doivent rester sur la plateforme."
        )}`
      );
    }
  }

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    content,
    document_url: documentUrl,
    document_type: documentType,
    document_bucket: documentUrl ? documentBucket : null,
  });

  if (conversation?.is_simulation) {
    // "Simuler un projet" (demande de Rose du 10/12/2026) : l'autre
    // participant est une IA (lib/simulation.js), pas un vrai utilisateur
    // à notifier — on génère sa réponse à la place, de façon synchrone
    // (même raison que partout ailleurs sur le site : unstable_after()
    // n'existe pas dans cette version de Next.js).
    const botId = conversation.client_id === user.id ? conversation.artisan_id : conversation.client_id;
    const botRole = conversation.client_id === user.id ? "artisan" : "client";

    const { data: history } = await supabase
      .from("messages")
      .select("sender_id, content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(20);

    let aiHistory = (history || [])
      .filter((m) => m.content)
      .map((m) => ({ role: m.sender_id === botId ? "assistant" : "user", content: m.content }));
    // L'API Anthropic exige que le tour "user" précède : le tout premier
    // message de la conversation est l'ouverture de l'IA (assistant), on
    // ne le renvoie pas comme contexte initial.
    const firstUserIdx = aiHistory.findIndex((m) => m.role === "user");
    if (firstUserIdx > 0) aiHistory = aiHistory.slice(firstUserIdx);

    const admin = createAdminClient();

    // Séquençage forcé, décidé par le serveur et pas par le modèle
    // (demande de Rose du 11/12/2026 : conversation courte, puis
    // rendez-vous réservé, puis projet démarré — jamais laissé à
    // l'appréciation de l'IA, qui hésitait ou prétendait avoir agi sans
    // avoir rien fait) : pas encore de projet et pas encore de
    // rendez-vous → force la réservation après un premier échange libre ;
    // pas encore de projet mais rendez-vous déjà pris → force le
    // démarrage du projet au tour suivant ; projet déjà démarré → l'IA
    // discute librement, le reste avance tout seul via les vraies actions
    // du professionnel.
    let forceTool = null;
    if (!conversation.simulation_project_id) {
      const { data: existingAppt } = await admin
        .from("appointments")
        .select("id")
        .eq("client_id", conversation.client_id)
        .eq("artisan_id", conversation.artisan_id)
        .eq("is_simulation", true)
        .limit(1)
        .maybeSingle();

      if (existingAppt) {
        forceTool = "start_project";
      } else {
        const botTurnCount = aiHistory.filter((m) => m.role === "assistant").length;
        if (botTurnCount >= 1) forceTool = "propose_appointment";
      }
    }

    const { content: aiContent, proposedAt, wantsStartProject } = await generateSimulationReply({
      botRole,
      history: aiHistory,
      forceTool,
    });

    // Un vrai client, quand on lui propose un rendez-vous, regarde le
    // calendrier et réserve un créneau réel — l'agent fait pareil ici
    // (demande de Rose du 11/12/2026), plutôt que de se contenter
    // d'annoncer une date en l'air.
    let bookedAppointment = null;
    if (proposedAt) {
      bookedAppointment = await bookRealSlotForSimulation(admin, {
        artisanId: conversation.artisan_id,
        clientId: conversation.client_id,
        preferredDate: proposedAt.toISOString().slice(0, 10),
      });
    }

    // Idem pour le démarrage du projet : l'agent ne fait pas que
    // "discuter", il lance réellement le projet sur la plateforme — le
    // professionnel reçoit alors la vraie notification et remplit
    // lui-même l'échéancier, le contrat, les livrables (demande de Rose
    // du 11/12/2026). Tout ce qui suit avance ensuite tout seul, en
    // réaction aux vraies actions du professionnel (cf.
    // onSimulationScheduleSubmitted / onSimulationDeliverablesUpdated).
    let projectUpdate = null;
    if (wantsStartProject) {
      projectUpdate = await startSimulationProject(admin, {
        conversationId,
        clientId: conversation.client_id,
        artisanId: conversation.artisan_id,
      });
    }

    const finalContent = [
      aiContent,
      bookedAppointment
        ? `✅ Rendez-vous réservé pour le ${new Date(bookedAppointment.scheduled_at).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })}.`
        : null,
      projectUpdate?.message || null,
    ]
      .filter(Boolean)
      .join("\n\n");

    await admin.from("messages").insert({
      conversation_id: conversationId,
      sender_id: botId,
      content: finalContent,
    });

    // Aucun créneau réellement disponible chez ce professionnel : on
    // retombe sur une simple proposition non confirmée plutôt que de
    // prétendre avoir réservé quelque chose qui n'existe pas.
    if (proposedAt && !bookedAppointment) {
      await admin.from("appointments").insert({
        client_id: conversation.client_id,
        artisan_id: conversation.artisan_id,
        scheduled_at: proposedAt.toISOString(),
        proposed_by: botId,
        status: "proposed",
        is_simulation: true,
      });
    }

    redirect(`/messages/${conversationId}`);
  }

  // Notifie tous les autres participants (plus seulement "l'autre partie" :
  // une conversation peut désormais en compter plus de deux).
  await Promise.all(
    participants.filter((p) => p.user_id !== user.id).map((p) => notifyNewMessage(p.user_id))
  );

  redirect(`/messages/${conversationId}`);
}

// Ajoute quelqu'un à une conversation en cours — uniquement entre
// professionnels d'un même projet (cf. demande du 2026-11) : celui qui
// ajoute doit déjà être dans la conversation, et la personne ajoutée doit
// réellement intervenir sur ce projet. Elle voit alors tout l'historique,
// la RLS n'étant plus limitée aux deux participants d'origine.
export async function addConversationParticipant(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  const newUserId = formData.get("userId");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  if (!newUserId) redirect(`/messages/${conversationId}`);

  const { data: conversation } = await supabase
    .from("conversations")
    .select("project_id")
    .eq("id", conversationId)
    .single();

  if (!conversation?.project_id) {
    redirect(`/messages/${conversationId}?error=${encodeURIComponent("On ne peut ajouter quelqu'un que dans une discussion liée à un projet.")}`);
  }

  // La personne ajoutée doit faire partie du projet : un des professionnels
  // (principal ou participant), ou le client — dans les deux sens : un
  // professionnel peut ajouter le client à l'espace, et le client peut
  // ajouter un professionnel (cf. demande du 2026-11).
  const { data: project } = await supabase.from("projects").select("artisan_id, client_id").eq("id", conversation.project_id).single();
  const { data: projectParticipants } = await supabase
    .from("project_participants")
    .select("artisan_id")
    .eq("project_id", conversation.project_id);
  const allowedIds = new Set([project?.artisan_id, project?.client_id, ...(projectParticipants || []).map((p) => p.artisan_id)]);

  if (!allowedIds.has(newUserId)) {
    redirect(`/messages/${conversationId}?error=${encodeURIComponent("Cette personne n'intervient pas sur ce projet.")}`);
  }

  const { error } = await supabase.from("conversation_participants").insert({
    conversation_id: conversationId,
    user_id: newUserId,
    added_by: user.id,
  });

  if (error && error.code !== "23505") {
    redirect(`/messages/${conversationId}?error=${encodeURIComponent(error.message)}`);
  }

  const { data: addedProfile } = await supabase.from("profiles").select("full_name").eq("id", newUserId).single();
  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    // Ce message système est vu par tout le monde dans la discussion, y
    // compris potentiellement le client : on ne met jamais que le prénom.
    content: `${addedProfile?.full_name ? firstNameOnly(addedProfile.full_name) : "Un participant"} a été ajouté à la discussion.`,
  });

  await notifyNewMessage(newUserId);

  redirect(`/messages/${conversationId}`);
}

// Retire quelqu'un de la conversation — symétrique à l'ajout : n'importe
// quel participant peut retirer n'importe quel autre participant (hors
// soi-même, qui n'a pas de sens ici — on quitterait sinon la discussion
// sans bouton pour y revenir). La RLS (DELETE sur conversation_participants)
// vérifie déjà que celui qui retire est bien dans la conversation.
export async function removeConversationParticipant(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  const targetUserId = formData.get("userId");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  if (!targetUserId || targetUserId === user.id) redirect(`/messages/${conversationId}`);

  const { data: targetProfile } = await supabase.from("profiles").select("full_name").eq("id", targetUserId).single();

  const { error } = await supabase
    .from("conversation_participants")
    .delete()
    .eq("conversation_id", conversationId)
    .eq("user_id", targetUserId);

  if (error) {
    redirect(`/messages/${conversationId}?error=${encodeURIComponent(error.message)}`);
  }

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    content: `${targetProfile?.full_name ? firstNameOnly(targetProfile.full_name) : "Un participant"} a été retiré de la discussion.`,
  });

  redirect(`/messages/${conversationId}`);
}

// Appel vidéo entre tous les participants de l'espace : aucun prestataire
// branché côté plateforme — c'est la personne qui lance l'appel qui crée
// elle-même son lien (Google Meet, ou autre) et le colle ici. On se
// contente de le partager comme un message spécial : tout le monde dans
// la conversation le voit et est notifié, grâce à la RLS déjà basée sur
// conversation_participants.
export async function startVideoCall(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  const videoLink = formData.get("videoLink")?.trim();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Pas encore ouvert au client (demande de Rose du 10/12/2026) : le
  // bouton est masqué côté client, ce garde-fou couvre un appel direct de
  // l'action.
  const { data: callerProfile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (callerProfile?.role === "client") redirect(`/messages/${conversationId}`);

  if (!videoLink) redirect(`/messages/${conversationId}`);

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    video_link: videoLink,
  });

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversationId);
  await Promise.all(
    (participantRows || []).filter((p) => p.user_id !== user.id).map((p) => notifyNewMessage(p.user_id))
  );

  redirect(`/messages/${conversationId}`);
}

export async function scheduleVideoMeeting(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  const scheduledAt = formData.get("scheduledAt");
  const videoLink = formData.get("videoLink")?.trim();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Pas encore ouvert au client (demande de Rose du 10/12/2026) : le
  // bouton est masqué côté client, ce garde-fou couvre un appel direct de
  // l'action.
  const { data: callerProfile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (callerProfile?.role === "client") redirect(`/messages/${conversationId}`);

  if (!scheduledAt || !videoLink) redirect(`/messages/${conversationId}`);

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    video_link: videoLink,
    video_scheduled_at: new Date(scheduledAt).toISOString(),
  });

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversationId);
  await Promise.all(
    (participantRows || []).filter((p) => p.user_id !== user.id).map((p) => notifyNewMessage(p.user_id))
  );

  redirect(`/messages/${conversationId}`);
}

// Envoi d'une note vocale : reçoit l'audio enregistré depuis le micro du
// téléphone (voir components/VoiceRecorder.jsx), le stocke dans le bucket
// "voice-notes", puis crée le message correspondant.
// NOTE IMPORTANTE : le filtre anti-numéro de téléphone ne s'applique
// qu'aux messages texte, il ne peut pas "écouter" l'audio pour vérifier
// si un numéro y est dit à l'oral.
export async function sendVoiceMessage(formData) {
  const supabase = createClient();
  const conversationId = formData.get("conversationId");
  // L'audio est déjà envoyé directement du navigateur vers le bucket
  // "voice-notes" (même principe que les pièces jointes de messagerie) :
  // on ne reçoit ici que le chemin de destination, jamais les octets.
  const path = formData.get("documentUrl");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !path) {
    return { error: "Échec de l'enregistrement." };
  }

  const { data: publicUrlData } = supabase.storage.from("voice-notes").getPublicUrl(path);

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    audio_url: publicUrlData.publicUrl,
  });

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversationId);

  await Promise.all(
    (participantRows || []).filter((p) => p.user_id !== user.id).map((p) => notifyNewMessage(p.user_id))
  );

  return { success: true };
}
