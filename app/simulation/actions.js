"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { getOrCreateSimulationBots, generateSimulationReply } from "@/lib/simulation";

// Bouton "Simuler un projet" (demande de Rose du 10/12/2026) : retrouve ou
// crée la conversation de simulation du viewer, génère le premier message
// de l'IA si elle vient d'être créée, puis atterrit directement dessus —
// même principe que startConversation (app/messages/actions.js). Passe par
// le client admin dès qu'il s'agit d'écrire "en tant que" le bot IA (son
// sender_id ne correspond à aucune session réelle, donc la RLS normale le
// refuserait) — exactement comme le reste de la plateforme le fait déjà
// pour les actions pré-session (cf. app/invite/[token]/contract/actions.js).
export async function startSimulation() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const isArtisan = profile?.role === "artisan";

  const { clientBotId, artisanBotId } = await getOrCreateSimulationBots();

  const clientId = isArtisan ? clientBotId : user.id;
  const artisanId = isArtisan ? user.id : artisanBotId;
  const botRole = isArtisan ? "client" : "artisan";
  const botId = isArtisan ? clientBotId : artisanBotId;

  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("conversations")
    .select("id")
    .eq("client_id", clientId)
    .eq("artisan_id", artisanId)
    .eq("is_simulation", true)
    .maybeSingle();

  if (existing) {
    redirect(`/messages/${existing.id}`);
  }

  const { data: created, error } = await admin
    .from("conversations")
    .insert({ client_id: clientId, artisan_id: artisanId, is_simulation: true })
    .select("id")
    .single();

  if (error || !created) {
    redirect(`/dashboard?error=${encodeURIComponent("La simulation n'a pas pu démarrer, réessaie dans un instant.")}`);
  }

  const { content } = await generateSimulationReply({ botRole, history: [] });
  await admin.from("messages").insert({
    conversation_id: created.id,
    sender_id: botId,
    content,
  });

  redirect(`/messages/${created.id}`);
}
