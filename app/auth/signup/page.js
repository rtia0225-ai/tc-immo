import Link from "next/link";
import SignupForm from "@/components/SignupForm";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function SignupPage({ searchParams }) {
  const role = searchParams?.role; // 'client' ou 'artisan', choisi à l'étape précédente
  const redirectTo = searchParams?.redirect || "";
  const qs = redirectTo ? `&redirect=${encodeURIComponent(redirectTo)}` : "";

  // Lien d'invitation envoyé par Rose à un professionnel déjà rencontré :
  // saute l'étape rendez-vous visio, compte approuvé directement.
  const inviteToken = searchParams?.invite || null;
  let inviteValid = false;
  if (inviteToken) {
    const admin = createAdminClient();
    const { data: invite } = await admin
      .from("artisan_invites")
      .select("id")
      .eq("token", inviteToken)
      .is("used_at", null)
      .maybeSingle();
    inviteValid = !!invite;
  }

  let technicians = [];
  let interviewSlots = [];
  if (role === "artisan") {
    const supabase = createClient();
    const { data } = await supabase
      .from("artisan_profiles")
      .select("id, profiles ( full_name )")
      .eq("trade", "Chef de chantier");
    technicians = (data || [])
      .filter((t) => t.profiles?.full_name)
      .map((t) => ({ id: t.id, name: t.profiles.full_name }));

    const today = new Date().toISOString().slice(0, 10);
    const { data: slots } = await supabase
      .from("interview_slots")
      .select("*")
      .eq("is_booked", false)
      .gte("date", today)
      .order("date", { ascending: true })
      .order("start_time", { ascending: true });
    interviewSlots = slots || [];
  }

  if (!role) {
    // Étape 1 : choix du rôle
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 bg-gray-50 px-4 py-16 text-center">
        <h1 className="font-heading text-3xl font-extrabold">Créez un compte</h1>

        <div className="mt-4 flex w-full max-w-sm flex-col gap-4">
          <Link
            href={`/auth/signup?role=client${qs}`}
            className="rounded-lg bg-forest py-4 font-heading font-bold text-white hover:bg-forest-dark"
          >
            Je veux construire une maison
          </Link>
          <Link
            href={`/auth/signup?role=artisan${qs}`}
            className="rounded-lg bg-brand py-4 font-heading font-bold text-white hover:bg-brand-dark"
          >
            Je suis un professionnel
          </Link>
          <p className="text-sm text-gray-500">Ou</p>
          <Link
            href={redirectTo ? `/auth/login?redirect=${encodeURIComponent(redirectTo)}` : "/auth/login"}
            className="rounded-lg bg-brand-light py-3 font-heading font-semibold text-brand-dark hover:brightness-95"
          >
            Connexion
          </Link>
        </div>
      </div>
    );
  }

  // Étape 2 : un seul formulaire complet, plus rien à faire après.
  // SignupForm est une Client Component qui gère elle-même l'envoi
  // (useFormState) : en cas d'erreur (ex. description trop courte), la
  // page ne recharge plus avec une nouvelle URL ?error=... — elle reste
  // sur place, donc rien de ce qui était déjà rempli n'est effacé. Demande
  // de Rose du 14/12/2026.
  return (
    <SignupForm
      role={role}
      redirectTo={redirectTo}
      technicians={technicians}
      interviewSlots={interviewSlots}
      inviteValid={inviteValid}
      inviteToken={inviteToken}
    />
  );
}
