"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { notifyNewAppointment, notifyAdminAppointment } from "@/lib/notifications";
import { completeSimulationCall } from "@/lib/simulation";

// Clic sur "Appeler pour faire le point" dans une simulation : pas de
// prise de créneau réelle (le bot-client ne décroche jamais), le
// rendez-vous fictif est directement créé "terminé". Voir
// completeSimulationCall (lib/simulation.js) pour la double vérification
// faite côté serveur.
export async function completeSimulationCallAction(formData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const projectId = formData.get("projectId");
  const artisanId = formData.get("artisanId");
  const milestoneId = formData.get("milestoneId");

  if (user.id !== artisanId) redirect(`/projects/${projectId}`);

  await completeSimulationCall({ projectId, artisanId, milestoneId });

  redirect(`/projects/${projectId}`);
}

export async function requestAppointment(formData) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const artisanId = formData.get("artisanId");
  const projectId = formData.get("projectId") || null;
  const milestoneId = formData.get("milestoneId") || null;
  const isRequired = formData.get("isRequired") === "true";
  const scheduledAt = formData.get("scheduledAt"); // datetime-local
  const notes = formData.get("notes");
  const callType = formData.get("callType") || null;

  // Un professionnel ne peut pas prendre rendez-vous avec lui-même (cf.
  // bookAvailabilitySlot — souvent dû à une session partagée entre deux
  // onglets d'un même navigateur).
  if (user.id === artisanId) {
    redirect(
      `${projectId ? `/projects/${projectId}` : "/appointments"}?error=${encodeURIComponent(
        "Impossible de prendre rendez-vous avec soi-même. Vérifie que tu es bien connecté sur le bon compte (client ou professionnel)."
      )}`
    );
  }

  // Même garde-fou qu'ailleurs sur le site : pas de doublon si un
  // rendez-vous pour cette même étape existe déjà (pas annulé), ou en cas
  // de double-clic rapide sur "proposer ce créneau".
  if (milestoneId) {
    const { data: existingCall } = await supabase
      .from("appointments")
      .select("id")
      .eq("milestone_id", milestoneId)
      .neq("status", "cancelled")
      .limit(1)
      .maybeSingle();
    if (existingCall) {
      redirect(projectId ? `/projects/${projectId}` : "/appointments");
    }
  } else {
    const { data: recentDuplicate } = await supabase
      .from("appointments")
      .select("id")
      .eq("client_id", user.id)
      .eq("artisan_id", artisanId)
      .eq("scheduled_at", new Date(scheduledAt).toISOString())
      .gte("created_at", new Date(Date.now() - 30000).toISOString())
      .limit(1)
      .maybeSingle();
    if (recentDuplicate) {
      redirect(projectId ? `/projects/${projectId}` : "/appointments");
    }
  }

  const { data: appointment, error } = await supabase
    .from("appointments")
    .insert({
      client_id: user.id,
      artisan_id: artisanId,
      project_id: projectId,
      milestone_id: milestoneId,
      is_required: isRequired,
      scheduled_at: new Date(scheduledAt).toISOString(),
      call_type: callType,
      notes,
      status: "proposed",
      proposed_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    const back = projectId ? `/projects/${projectId}` : `/appointments/new?artisan=${artisanId}`;
    return redirect(`${back}?error=${encodeURIComponent(error.message)}`);
  }

  // Notifie l'artisan (SMS + rappel), voir lib/notifications.js
  await notifyNewAppointment(appointment.id);
  // Alerte Rose par e-mail (demande du 19/12/2026), voir lib/notifications.js
  await notifyAdminAppointment(appointment.id);

  if (projectId) redirect(`/projects/${projectId}`);

  redirect("/appointments");
}

// Accepte le créneau tel que proposé par l'autre partie, et peut y joindre
// un lien de réunion (Meet, Zoom...). Accessible à qui N'A PAS proposé
// ce créneau, client ou artisan, selon le sens de la dernière proposition.
export async function confirmAppointment(formData) {
  const supabase = createClient();
  const appointmentId = formData.get("appointmentId");
  const meetingLink = formData.get("meetingLink");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("appointments")
    .update({
      status: "confirmed",
      meeting_link: meetingLink || null,
    })
    .eq("id", appointmentId)
    .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`)
    .neq("proposed_by", user.id);

  redirect("/appointments");
}

// Contre-proposition : client ou artisan propose une autre date/heure.
// Remet le rendez-vous en attente de confirmation par l'autre partie.
export async function proposeNewTime(formData) {
  const supabase = createClient();
  const appointmentId = formData.get("appointmentId");
  const scheduledAt = formData.get("scheduledAt");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("appointments")
    .update({
      scheduled_at: new Date(scheduledAt).toISOString(),
      status: "proposed",
      proposed_by: user.id,
      meeting_link: null,
    })
    .eq("id", appointmentId)
    .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`);

  await notifyNewAppointment(appointmentId);

  redirect("/appointments");
}

export async function cancelAppointment(formData) {
  const supabase = createClient();
  const appointmentId = formData.get("appointmentId");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: appointment } = await supabase
    .from("appointments")
    .select("availability_slot_id")
    .eq("id", appointmentId)
    .single();

  await supabase
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", appointmentId)
    .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`);

  // Le créneau redevient disponible pour quelqu'un d'autre
  if (appointment?.availability_slot_id) {
    await supabase
      .from("availability_slots")
      .update({ is_booked: false })
      .eq("id", appointment.availability_slot_id);
  }

  redirect("/appointments");
}

// Marque un rendez-vous comme effectivement tenu. Pour un rendez-vous lié
// à une étape (appel de validation obligatoire), c'est ce qui débloque
// la validation de l'étape dans le parcours du projet.
export async function markAppointmentCompleted(formData) {
  const supabase = createClient();
  const appointmentId = formData.get("appointmentId");
  const projectId = formData.get("projectId");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("appointments")
    .update({ status: "completed" })
    .eq("id", appointmentId)
    .or(`client_id.eq.${user.id},artisan_id.eq.${user.id}`);

  redirect(projectId ? `/projects/${projectId}` : "/appointments");
}
