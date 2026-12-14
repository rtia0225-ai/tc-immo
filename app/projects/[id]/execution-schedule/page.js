import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { submitExecutionSchedule } from "../../actions";
import MilestoneBuilder from "@/components/MilestoneBuilder";
import SubmitButton from "@/components/SubmitButton";

const DEFAULT_EXECUTION_PHASE = "Gros œuvre";

// Deuxième échéancier d'un architecte en suivi de chantier : le suivi
// d'exécution / gros œuvre, distinct de ses honoraires d'architecte
// (/schedule). Rempli soit par l'architecte lui-même, soit par le chef de
// chantier qu'il a déclaré — l'argent reste payé à l'architecte dans tous
// les cas. Cf. consigne Rose du 2026-11-25.
//
// Par défaut, tout tient dans une seule étape nommée "Gros œuvre", que
// l'architecte peut renommer librement (ex: "Suivi complet"). Il garde
// la possibilité d'ajouter d'autres étapes nommées librement plus tard
// (lien "commencer une nouvelle étape", ?new=1) — jamais obligatoire.
// Cf. demande de Rose du 14/12/2026.
export default async function ExecutionSchedulePage({ params, searchParams }) {
  const supabase = createClient();
  const { id } = params;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: project } = await supabase
    .from("projects")
    .select(
      "id, title, currency, artisan_id, architect_site_supervision, architect_site_manager_id, client:client_id ( full_name ), artisan:artisan_id ( profiles ( full_name ) )"
    )
    .eq("id", id)
    .single();

  if (!project) return <p className="px-4 py-12">Projet introuvable.</p>;

  const isArchitect = project.artisan_id === user.id;
  const isDelegatedSiteManager = project.architect_site_manager_id === user.id;
  if (!project.architect_site_supervision || (!isArchitect && !isDelegatedSiteManager)) {
    redirect(`/projects/${id}`);
  }

  // Toutes les étapes déjà déclarées (tous noms d'étape confondus), pour
  // savoir laquelle est en cours de remplissage par défaut. Les lignes
  // créées avant cette fonctionnalité n'ont pas de nom d'étape : on les
  // traite comme la phase par défaut ("Gros œuvre").
  const { data: allExecutionMilestones } = await supabase
    .from("project_milestones")
    .select("id, title, payment_percentage, amount, team_phones, phase, paid_at, milestone_deliverables ( label, order_index )")
    .eq("project_id", id)
    .eq("artisan_id", project.artisan_id)
    .eq("track", "execution")
    .order("order_index", { ascending: true });

  const withPhase = (allExecutionMilestones || []).map((m) => ({ ...m, phase: m.phase || DEFAULT_EXECUTION_PHASE }));
  const distinctPhases = [];
  withPhase.forEach((m) => {
    if (!distinctPhases.includes(m.phase)) distinctPhases.push(m.phase);
  });
  const lastPhase = distinctPhases[distinctPhases.length - 1];
  const lastPhaseFullyPaid = withPhase.length > 0 && withPhase.every((m) => m.phase !== lastPhase || m.paid_at);

  // ?new=1 (lien "commencer une nouvelle étape") : on repart d'un
  // formulaire vide, à nommer. Sinon, on corrige l'étape en cours (la
  // dernière), ou on en commence une si aucune n'existe encore.
  const startNewPhase = searchParams?.new === "1";
  const targetPhase = startNewPhase ? "" : lastPhase || DEFAULT_EXECUTION_PHASE;
  const existingMilestones = startNewPhase ? [] : withPhase.filter((m) => m.phase === targetPhase);

  const initialRows = existingMilestones.map((m) => ({
    title: m.title,
    percentage: String(m.payment_percentage ?? ""),
    deliverable: (m.milestone_deliverables || [])
      .sort((a, b) => a.order_index - b.order_index)
      .map((d) => d.label)
      .join(", "),
    teamPhones: (m.team_phones || []).join(", "),
  }));

  const existingAmountRow = existingMilestones[0];
  const impliedTotal =
    existingAmountRow?.payment_percentage > 0
      ? Math.round((Number(existingAmountRow.amount) * 100) / Number(existingAmountRow.payment_percentage))
      : undefined;

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-heading text-2xl font-bold">Échéancier d'exécution (gros œuvre)</h1>
      <p className="mt-1 text-sm text-gray-500">
        {project.title} — suivi de chantier de {project.artisan?.profiles?.full_name || "l'architecte"}
      </p>

      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
      )}

      <form action={submitExecutionSchedule} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="projectId" value={project.id} />

        <div>
          <label className="mb-1 block text-sm font-medium">Nom de cette étape</label>
          <input
            name="phaseName"
            required
            defaultValue={targetPhase}
            placeholder="ex: Gros œuvre"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
          <p className="mt-1 text-xs text-gray-500">
            Par défaut, tout le suivi de chantier tient dans une seule étape. Donne-lui le nom que tu veux ; tu pourras en ajouter d'autres plus tard si tu préfères découper (gros œuvre, finitions...).
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Montant total convenu pour cette étape ({project.currency || "XOF"})
          </label>
          <input
            type="number"
            name="amount"
            required
            min="0"
            step="0.01"
            defaultValue={impliedTotal}
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>

        <MilestoneBuilder trade={null} initialRows={initialRows} />

        <SubmitButton
          pendingLabel="Envoi en cours…"
          className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          Envoyer au client
        </SubmitButton>
      </form>

      {!startNewPhase && distinctPhases.length > 0 && lastPhaseFullyPaid && (
        <a href={`/projects/${project.id}/execution-schedule?new=1`} className="mt-4 inline-block text-sm font-semibold text-brand">
          + Commencer une nouvelle étape
        </a>
      )}
    </div>
  );
}
