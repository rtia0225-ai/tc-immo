import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import VoiceRecorder from "@/components/VoiceRecorder";
import ConversationMessageForm from "@/components/ConversationMessageForm";
import ConversationSpacePanel from "@/components/ConversationSpacePanel";
import { firstNameOnly } from "@/lib/displayName";

function formatDateTime(d) {
  return new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

export default async function ConversationPage({ params, searchParams }) {
  const supabase = createClient();
  const { id } = params;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: conversation } = await supabase
    .from("conversations")
    .select("project_id, client_id, is_simulation, regarding:regarding_artisan_id ( profiles ( full_name ) ), project:project_id ( title )")
    .eq("id", id)
    .maybeSingle();

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", id);
  const participantIds = new Set((participantRows || []).map((p) => p.user_id));

  // Tous les professionnels du projet (principal + participants) ainsi que
  // le client, pour afficher aussi bien ceux déjà dans l'espace (📞
  // contact) que ceux qu'on peut y ajouter d'un coup (+) — dans les deux
  // sens : un professionnel peut ajouter le client, le client peut ajouter
  // un professionnel (cf. demande du 2026-11).
  let professionals = [];
  let isClientViewer = false;
  if (conversation?.project_id) {
    const { data: project } = await supabase
      .from("projects")
      .select(
        "artisan_id, client_id, artisan:artisan_id ( trade, profiles ( full_name, avatar_url, phone ) ), client:client_id ( full_name, avatar_url, phone )"
      )
      .eq("id", conversation.project_id)
      .single();
    const { data: projectParticipants } = await supabase
      .from("project_participants")
      .select("artisan_id, artisan:artisan_id ( trade, profiles ( full_name, avatar_url, phone ) )")
      .eq("project_id", conversation.project_id);

    isClientViewer = project?.client_id === user.id;

    const everyone = [
      ...(project?.artisan_id
        ? [{
            id: project.artisan_id,
            name: project.artisan?.profiles?.full_name,
            trade: project.artisan?.trade,
            avatarUrl: project.artisan?.profiles?.avatar_url,
            phone: project.artisan?.profiles?.phone,
          }]
        : []),
      ...(projectParticipants || []).map((p) => ({
        id: p.artisan_id,
        name: p.artisan?.profiles?.full_name,
        trade: p.artisan?.trade,
        avatarUrl: p.artisan?.profiles?.avatar_url,
        phone: p.artisan?.profiles?.phone,
      })),
      ...(project?.client_id
        ? [{
            id: project.client_id,
            name: project.client?.full_name,
            trade: "Client",
            avatarUrl: project.client?.avatar_url,
            phone: project.client?.phone,
            isClient: true,
          }]
        : []),
    ];

    // Le numéro de téléphone ne doit jamais atteindre le navigateur sauf
    // dans le seul cas où il peut légitimement être révélé (un
    // professionnel qui affiche celui d'un autre professionnel, jamais
    // celui du client) — sinon il resterait inspectable (devtools, payload
    // React) même si le bouton "📞" ne s'affiche pas pour ce viewer.
    professionals = everyone
      .filter((p) => p.id !== user.id)
      .map((p) => ({
        ...p,
        // Un client ne doit jamais voir le nom de famille d'un
        // professionnel (cf. consigne Rose) ; ici, dès que le viewer est
        // le client, tout ce qui reste dans la liste est un professionnel
        // (son propre client a été retiré par le filtre ci-dessus).
        name: isClientViewer ? firstNameOnly(p.name) : p.name,
        phone: !isClientViewer && !p.isClient ? p.phone : null,
        inConversation: participantIds.has(p.id),
      }));
  } else if (conversation) {
    // Conversation hors projet (contact direct depuis une fiche artisan,
    // avant tout projet) : pas de liste de participants à afficher, mais
    // isClientViewer doit quand même être déterminé correctement, sinon un
    // vrai client y verrait les boutons "Rendez-vous"/"Appeler".
    isClientViewer = conversation.client_id === user.id;
  }

  const { data: messages } = await supabase
    .from("messages")
    .select(
      "id, content, audio_url, document_url, document_type, document_bucket, video_link, video_scheduled_at, sender_id, created_at, sender:sender_id ( full_name )"
    )
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  // Ouvrir la conversation marque ses messages comme lus (demande de Rose
  // du 11/12/2026 : la pastille de notification ne partait jamais, aucun
  // message n'était marqué lu nulle part sur le site).
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", id)
    .neq("sender_id", user.id)
    .is("read_at", null);

  const messagesWithDocs = await Promise.all(
    (messages || []).map(async (m) => {
      if (!m.document_url) return m;
      const { data } = await supabase.storage
        .from(m.document_bucket || "project-deliverables")
        .createSignedUrl(m.document_url, 3600);
      return { ...m, documentSignedUrl: data?.signedUrl || null };
    })
  );

  return (
    <div className="mx-auto flex h-[80vh] max-w-6xl flex-col px-4 py-4">
      {conversation?.is_simulation && (
        <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-xs font-bold text-brand-dark">
          Simulation
        </span>
      )}
      {conversation?.regarding?.profiles?.full_name && (
        <p className="mb-2 text-sm text-gray-500">
          Au sujet de :{" "}
          <strong className="text-ink">
            {isClientViewer ? firstNameOnly(conversation.regarding.profiles.full_name) : conversation.regarding.profiles.full_name}
          </strong>
        </p>
      )}

      <ConversationSpacePanel
        conversationId={id}
        professionals={professionals}
        isClientViewer={isClientViewer}
        isSimulation={!!conversation?.is_simulation}
      />

      {searchParams?.error && (
        <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {searchParams.error}
        </p>
      )}

      <div className="flex-1 overflow-y-auto rounded-lg bg-white shadow-card p-4">
        {!messagesWithDocs || messagesWithDocs.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun message. Écris le premier !</p>
        ) : (
          <div className="flex flex-col gap-3">
            {messagesWithDocs.map((m) => (
              <div
                key={m.id}
                className={`max-w-xs rounded-lg p-3 text-sm ${
                  m.sender_id === user.id ? "ml-auto bg-brand text-white" : "bg-gray-100"
                }`}
              >
                {m.sender_id !== user.id && participantIds.size > 2 && (
                  <p className="mb-1 text-[10px] font-bold text-gray-400">
                    {isClientViewer ? firstNameOnly(m.sender?.full_name) : m.sender?.full_name}
                  </p>
                )}
                {m.audio_url && <audio controls src={m.audio_url} className="h-10 w-56" />}
                {m.content && <p>{m.content}</p>}
                {m.video_link && (
                  <div className="mt-1">
                    {m.video_scheduled_at && (
                      <p className="text-xs font-semibold">
                        📅 RDV visio : {formatDateTime(m.video_scheduled_at)}
                      </p>
                    )}
                    <a
                      href={m.video_link}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-1 inline-block rounded-lg px-3 py-1.5 text-xs font-bold ${
                        m.sender_id === user.id ? "bg-white text-brand" : "bg-brand text-white"
                      }`}
                    >
                      📹 Rejoindre l'appel
                    </a>
                  </div>
                )}
                {m.documentSignedUrl && (
                  <a
                    href={m.documentSignedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-1 inline-block text-xs font-semibold underline ${m.sender_id === user.id ? "text-white" : "text-brand"}`}
                  >
                    📎 Voir le document
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <VoiceRecorder conversationId={id} />
        <ConversationMessageForm conversationId={id} projectId={conversation?.project_id} currentUserId={user.id} />
      </div>
    </div>
  );
}
