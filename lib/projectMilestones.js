// Petites fonctions utilitaires sur les étapes de projet, partagées par
// app/projects/milestones-actions.js (actions "use server" côté vraie
// plateforme) et lib/simulation.js (hooks de la simulation, cf. demande
// de Rose du 11/12/2026). Fichier séparé — plutôt que défini dans
// milestones-actions.js, qui est "use server" et n'autorise que des
// exports async directement appelables depuis le client — pour éviter un
// import circulaire entre ces deux fichiers.

export async function checkAllDeliverablesUploaded(supabase, milestoneId) {
  const { data: deliverables } = await supabase
    .from("milestone_deliverables")
    .select("deliverable_files ( id )")
    .eq("milestone_id", milestoneId);
  if (!deliverables || deliverables.length === 0) return true; // aucun livrable défini pour cette étape
  return deliverables.every((d) => (d.deliverable_files || []).length > 0);
}

// Fait avancer le statut global du projet (utilisé par la page Revenus)
// entièrement seul, à partir des vrais paiements — aucun bouton, nulle
// part : "awaiting_payment" → "funded" dès le premier paiement confirmé,
// puis → "released" dès que toutes les étapes de tous les intervenants
// sont payées (l'argent est alors bien chez les professionnels, il n'y a
// rien d'autre à décider).
export async function advanceProjectStatusFromPayment(supabase, projectId) {
  const { data: project } = await supabase.from("projects").select("status").eq("id", projectId).single();
  if (!project || project.status === "released") return;

  const { data: allMilestones } = await supabase
    .from("project_milestones")
    .select("paid_at")
    .eq("project_id", projectId);

  const allPaid = (allMilestones || []).length > 0 && allMilestones.every((m) => !!m.paid_at);

  let nextStatus = null;
  if (allPaid) {
    nextStatus = "released";
  } else if (project.status === "awaiting_payment" || project.status === "draft") {
    nextStatus = "funded";
  }

  if (nextStatus && nextStatus !== project.status) {
    await supabase
      .from("projects")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", projectId);
    await supabase.from("escrow_events").insert({
      project_id: projectId,
      event_type: nextStatus,
      metadata: { triggered_by: "auto_payment" },
    });
  }
}
