"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { signup } from "@/app/auth/actions";
import { CI_CITIES } from "@/lib/constants";
import ArtisanRegistrationExtras from "@/components/ArtisanRegistrationExtras";
import CitySelect from "@/components/CitySelect";
import CountryAndCitySelect from "@/components/CountryAndCitySelect";
import PasswordField from "@/components/PasswordField";

const initialState = { error: null, existing: false };

function SubmitButton({ role }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-lg py-3 font-heading font-bold text-white disabled:opacity-60 ${
        role === "artisan" ? "bg-brand hover:bg-brand-dark" : "bg-forest hover:bg-forest-dark"
      }`}
    >
      {pending ? "Création en cours..." : "Créer mon compte"}
    </button>
  );
}

// Formulaire client (et non plus affiché directement par la Server
// Component de la page) : avec useFormState, quand signup() renvoie une
// erreur (ex. description trop courte), la page ne navigue pas vers une
// nouvelle URL avec ?error=... comme avant — elle reste sur place. Tout ce
// que la personne avait déjà rempli reste donc dans le formulaire au lieu
// d'être effacé. Demande de Rose du 14/12/2026 : "c'est fatigant de tout
// renseigner à chaque fois".
export default function SignupForm({
  role,
  redirectTo,
  technicians,
  interviewSlots,
  inviteValid,
  inviteToken,
}) {
  const [state, formAction] = useFormState(signup, initialState);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-heading text-2xl font-bold">
        {role === "artisan" ? "Inscription, Professionnel" : "Inscription, Client"}
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        <Link
          href={`/auth/signup${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="underline"
        >
          ← Changer de profil
        </Link>
      </p>
      {state?.error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          <p>{state.error}</p>
          {state?.existing && (
            <p className="mt-1">
              <Link href="/auth/login" className="underline">Se connecter</Link> ou{" "}
              <Link href="/auth/forgot-password" className="underline">mot de passe oublié</Link> ?
            </p>
          )}
        </div>
      )}

      <form action={formAction} className="mt-6 flex flex-col gap-8">
        <input type="hidden" name="role" value={role} />
        <input type="hidden" name="redirect" value={redirectTo} />
        {inviteValid && <input type="hidden" name="inviteToken" value={inviteToken} />}

        {/* --- Compte --- */}
        <div className="flex flex-col gap-4">
          {/* Saisis séparément (le prénom, s'il y en a plusieurs, reste un
              seul mot) : seul ce prénom est ensuite montré au client sur
              toute la plateforme — le nom complet n'apparaît que dans son
              propre espace, chez l'admin et sur le contrat. Cf. consigne
              Rose du 2026-11-25. */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Prénom</label>
              <input
                name="firstName"
                required
                placeholder="ex: Jean Marc"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Nom</label>
              <input name="lastName" required className="w-full rounded-lg border border-gray-300 p-2" />
            </div>
          </div>
          {role === "client" ? (
            <div>
              <label className="mb-1 block text-sm font-medium">Email</label>
              <input
                type="email"
                name="identifier"
                required
                placeholder="email@exemple.com"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium">Email ou numéro de téléphone</label>
              <input
                type="text"
                name="identifier"
                required
                placeholder="email@exemple.com ou 07 00 00 00 00"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium">Mot de passe</label>
            <PasswordField minLength={6} />
          </div>
          {role === "artisan" ? (
            <div>
              <label className="mb-1 block text-sm font-medium">Ville de base</label>
              <CitySelect cities={CI_CITIES} name="city" required />
            </div>
          ) : (
            <CountryAndCitySelect />
          )}
        </div>

        {role === "artisan" && (
          <ArtisanRegistrationExtras
            technicians={technicians}
            interviewSlots={interviewSlots}
            skipInterview={inviteValid}
            beforeDescription={
              <div>
                <label className="mb-2 block text-sm font-medium">Mobilité</label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="mobilityScope" value="all" defaultChecked />
                    Disponible partout en Côte d'Ivoire
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="mobilityScope" value="selected" />
                    Villes spécifiques uniquement
                  </label>
                </div>
                <div className="mt-2">
                  <CitySelect cities={CI_CITIES} name="mobilityCities" multiple placeholder="Ajouter une ville..." />
                </div>
              </div>
            }
            afterDescription={
              <div>
                <label className="mb-1 block text-sm font-medium">Années d'expérience</label>
                <input
                  type="number"
                  name="yearsExperience"
                  min="0"
                  defaultValue="0"
                  className="w-full rounded-lg border border-gray-300 p-2"
                />
              </div>
            }
          />
        )}

        <label className="flex items-start gap-2 text-sm text-gray-600">
          <input type="checkbox" name="confirmAdult" required className="mt-0.5 accent-brand" />
          <span>Je confirme être majeur(e).</span>
        </label>

        <label className="flex items-start gap-2 text-sm text-gray-600">
          <input type="checkbox" name="acceptTerms" required className="mt-0.5 accent-brand" />
          <span>
            J'ai lu et j'accepte les{" "}
            <a href="/cgu" target="_blank" className="text-brand underline">Conditions Générales d'Utilisation</a>
            {" "}et la{" "}
            <a href="/confidentialite" target="_blank" className="text-brand underline">Politique de confidentialité</a>.
          </span>
        </label>

        <SubmitButton role={role} />
      </form>
    </div>
  );
}
