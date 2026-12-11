"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getOrCreateSimulationClientBot, startSimulationProject } from "@/lib/simulation";

// Bouton "Simuler un projet" (demande de Rose du 10/12/2026, recentré le
// 12/12/2026 : plus de messagerie ni de rendez-vous, le clic démarre
// directement un projet de simulation avec un client fictif). Réservé aux
// professionnels : c'est leur parcours (remplir l'échéancier, signer,
// déposer les livrables) que la simulation fait pratiquer.
export async function startSimulation() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "artisan") {
    redirect("/dashboard");
  }

  const clientBotId = await getOrCreateSimulationClientBot();
  const result = await startSimulationProject({ clientId: clientBotId, artisanId: user.id });

  if (!result) {
    redirect(`/dashboard?error=${encodeURIComponent("La simulation n'a pas pu démarrer, réessaie dans un instant.")}`);
  }

  redirect(`/projects/${result.projectId}`);
}
