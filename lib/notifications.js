// NOTE IMPORTANTE :
// Ce fichier ne fait qu'écrire les événements en base pour l'instant.
// Pour envoyer de vrais SMS (rappel de RDV avec lien, notification de
// nouveau message), il faut brancher un prestataire comme Twilio,
// Vonage, ou un fournisseur local (ex: Orange SMS API, MTN).
//
// Exemple d'intégration Twilio (à décommenter une fois le compte créé
// et les variables TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM
// ajoutées dans .env.local et sur Vercel) :
//
// import twilio from "twilio";
// const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
// await client.messages.create({
//   to: phoneNumber,
//   from: process.env.TWILIO_FROM,
//   body: message,
// });

import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";
import webpush from "web-push";

// E-mail personnel de Rose, utilisé pour les alertes qu'elle veut recevoir
// elle-même (déjà utilisé ailleurs pour les signatures de NDA, cf.
// app/projects/actions.js). Demande du 19/12/2026 : tant qu'il n'y a pas de
// vraie notification professionnel (SMS = simple log plus haut, push = 0
// abonné pour l'instant), Rose veut être alertée par e-mail des nouvelles
// inscriptions, des messages d'un client à un professionnel et des
// rendez-vous demandés, pour relayer et pousser les pros à répondre vite —
// en plus du fil /admin/feed, qu'elle doit consulter elle-même.
const ROSE_EMAIL = "rtia0225@gmail.com";

function isRealProfile(p) {
  return !!p && !p.is_test_bot && !p.is_tester && !p.is_simulation_bot;
}

export async function notifyAdminNewSignup({ fullName, role, city, country }) {
  const roleLabel = role === "artisan" ? "professionnel" : "client";
  await sendEmail({
    to: ROSE_EMAIL,
    subject: `Nouvelle inscription — ${roleLabel} : ${fullName}`,
    text: `${fullName} vient de s'inscrire comme ${roleLabel}${city ? ` (${city}${country ? `, ${country}` : ""})` : ""}.`,
  });
}

function messagePreview({ content, audioUrl, documentUrl, videoLink }) {
  if (content) return `« ${content.length > 300 ? `${content.slice(0, 300)}…` : content} »`;
  if (audioUrl) return "(message vocal)";
  if (documentUrl) return "(document envoyé)";
  if (videoLink) return "(proposition de rendez-vous visio)";
  return "(message)";
}

// Un client a écrit à un professionnel (tous les points d'envoi de message
// de app/messages/actions.js, uniquement quand l'expéditeur est le client
// de la conversation) : Rose veut être au courant pour pouvoir relayer et
// pousser le professionnel à répondre vite.
export async function notifyAdminClientMessage({ clientId, artisanId, content, audioUrl, documentUrl, videoLink }) {
  if (!clientId || !artisanId) return;
  const supabase = createClient();
  const { data: people } = await supabase
    .from("profiles")
    .select("id, full_name, is_test_bot, is_tester, is_simulation_bot")
    .in("id", [clientId, artisanId]);
  const client = people?.find((p) => p.id === clientId);
  const artisan = people?.find((p) => p.id === artisanId);
  if (!isRealProfile(client)) return;

  await sendEmail({
    to: ROSE_EMAIL,
    subject: `Message de ${client?.full_name || "un client"} à ${artisan?.full_name || "un professionnel"}`,
    text: `${client?.full_name || "Un client"} a écrit à ${artisan?.full_name || "un professionnel"} :\n\n${messagePreview({
      content,
      audioUrl,
      documentUrl,
      videoLink,
    })}\n\nÀ relayer si besoin pour une réponse rapide.`,
  });
}

// Un client a demandé un rendez-vous à un professionnel (requestAppointment,
// app/appointments/actions.js). Ne notifie que si le demandeur est bien un
// client (ce même formulaire peut servir à proposer un appel de suivi côté
// pro, auquel cas ce n'est pas l'événement que Rose a demandé).
export async function notifyAdminAppointment(appointmentId) {
  if (!appointmentId) return;
  const supabase = createClient();
  const { data: appointment } = await supabase
    .from("appointments")
    .select(
      `scheduled_at, client_id, artisan_id,
       client:client_id ( full_name, role, is_test_bot, is_tester, is_simulation_bot ),
       artisan:artisan_id ( profiles:id ( full_name ) )`
    )
    .eq("id", appointmentId)
    .single();
  if (!appointment || appointment.client?.role !== "client" || !isRealProfile(appointment.client)) return;

  const date = new Date(appointment.scheduled_at).toLocaleString("fr-FR");
  await sendEmail({
    to: ROSE_EMAIL,
    subject: `Rendez-vous demandé — ${appointment.client?.full_name || "un client"} avec ${appointment.artisan?.profiles?.full_name || "un professionnel"}`,
    text: `${appointment.client?.full_name || "Un client"} a proposé un rendez-vous le ${date} avec ${appointment.artisan?.profiles?.full_name || "un professionnel"}.`,
  });
}

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    "mailto:contact@tc-immo.local",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// IMPORTANT : sendPush()/sendSms() sont appelées depuis presque chaque
// action du site (nouveau message, rendez-vous, étape de paiement,
// document, etc.), toujours avec un simple "await" avant la redirection.
// Il y a eu une tentative de reporter ce travail après la réponse HTTP
// avec unstable_after(), mais cette fonction n'existe pas dans cette
// version/cet environnement Next.js : elle échouait silencieusement en
// production ("unstable_after is not a function"), ce qui faisait planter
// TOUTE action appelant sendPush/sendSms (nouveau message, rendez-vous,
// signature de contrat, etc.). Corrigé le 08/12/2026 : le travail
// s'exécute directement ici, avant que la fonction ne retourne.
export async function sendPush(userId, title, body, url = "/") {
  if (!userId || !process.env.VAPID_PRIVATE_KEY) return;

  const supabase = createClient();

  const { data: subscriptions } = await supabase
    .from("push_subscriptions")
    .select("*")
    .eq("user_id", userId);

  if (!subscriptions || subscriptions.length === 0) return;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          JSON.stringify({ title, body, url })
        );
      } catch (err) {
        // Abonnement expiré/révoqué : on le supprime silencieusement.
        if (err.statusCode === 404 || err.statusCode === 410) {
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
        }
      }
    })
  );
}

async function sendSms(phoneNumber, message) {
  if (!phoneNumber) return;
  // TODO : remplacer ce console.log par un vrai appel à un prestataire SMS
  // (Twilio, Orange...) quand ce partenariat sera en place.
  console.log(`[SMS à ${phoneNumber}] ${message}`);
}

export async function notifyNewAppointment(appointmentId) {
  const supabase = createClient();

  const { data: appointment } = await supabase
    .from("appointments")
    .select(
      `scheduled_at, meeting_link,
       artisan_id, artisan:artisan_id ( profiles:id ( phone, full_name ) )`
    )
    .eq("id", appointmentId)
    .single();

  if (!appointment) return;

  const date = new Date(appointment.scheduled_at).toLocaleString("fr-FR");
  await sendSms(
    appointment.artisan?.profiles?.phone,
    `TCHolding-Immo : nouveau rendez-vous demandé le ${date}. Connectez-vous pour confirmer.`
  );
  await sendPush(
    appointment.artisan_id,
    "Nouveau rendez-vous",
    `Un rendez-vous est proposé pour le ${date}.`,
    "/appointments"
  );
}

export async function notifyAppointmentReminder(appointmentId) {
  const supabase = createClient();

  const { data: appointment } = await supabase
    .from("appointments")
    .select(
      `scheduled_at, meeting_link, client_id, artisan_id,
       client:client_id ( phone ),
       artisan:artisan_id ( profiles:id ( phone ) )`
    )
    .eq("id", appointmentId)
    .single();

  if (!appointment) return;

  const link = appointment.meeting_link
    ? ` Lien : ${appointment.meeting_link}`
    : "";
  const message = `TCHolding-Immo : rappel de votre rendez-vous.${link}`;

  await sendSms(appointment.client?.phone, message);
  await sendSms(appointment.artisan?.profiles?.phone, message);
  await sendPush(appointment.client_id, "Rappel de rendez-vous", message, "/appointments");
  await sendPush(appointment.artisan_id, "Rappel de rendez-vous", message, "/appointments");
}

// À appeler une seule fois, juste après avoir repassé
// SENSITIVE_PROFILE_DATA_DISABLED à false dans lib/constants.js (fin des
// procédures de vérification de Rose) : prévient tous les pros par push
// qu'ils peuvent désormais envoyer leurs documents sensibles (pièce
// d'identité, attestation d'Ordre, assurance, NCC/RCCM, compte bancaire).
export async function notifySensitiveDataUnlocked() {
  const supabase = createClient();

  const { data: artisans } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "artisan");

  if (!artisans || artisans.length === 0) return;

  await Promise.all(
    artisans.map((a) =>
      sendPush(
        a.id,
        "Vous pouvez compléter votre profil",
        "Pièce d'identité, attestation professionnelle, assurance, compte bancaire... vous pouvez maintenant les envoyer depuis Mes infos.",
        "/dashboard/infos"
      )
    )
  );
}

export async function notifyNewMessage(recipientProfileId) {
  const supabase = createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("phone")
    .eq("id", recipientProfileId)
    .single();

  if (!profile) return;

  await sendSms(profile.phone, "TCHolding-Immo : vous avez reçu un nouveau message.");
  await sendPush(recipientProfileId, "Nouveau message", "Vous avez reçu un nouveau message sur TCHolding-Immo.", "/messages");
}
