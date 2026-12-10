import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { updateArtisanProfile, addArtisanPhoto, deleteArtisanPhoto, uploadAvatar, updateClientProfile } from "./actions";
import { CI_CITIES, CONSTRUCTION_SERVICES, MAX_REALISATION_PHOTOS } from "@/lib/constants";
import FileInputButton from "@/components/FileInputButton";
import DirectUploadForm from "@/components/DirectUploadForm";
import TradeAndServices from "@/components/TradeAndServices";
import CitySelect from "@/components/CitySelect";
import CountryAndCitySelect from "@/components/CountryAndCitySelect";
import ProfileCompletionIntro from "@/components/ProfileCompletionIntro";
import { countWords, isNewProfile, getMissingRequirements } from "@/lib/profileCompletion";

export default async function ProfileEditPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Espace client : formulaire simple, distinct de celui de l'artisan.
  if (profile?.role === "client") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-heading text-2xl font-bold">Mes infos</h1>

        {searchParams?.success && (
          <p className="mt-4 rounded-lg bg-forest-light p-3 text-sm text-forest">Enregistré.</p>
        )}
        {searchParams?.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{searchParams.error}</p>
        )}

        <div className="mt-6 flex items-center gap-4">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`${profile.avatar_url}?v=${Date.now()}`} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 font-heading text-lg font-bold text-gray-300">
              {profile?.full_name?.slice(0, 2).toUpperCase()}
            </div>
          )}
          <DirectUploadForm
            finalizeAction={uploadAvatar}
            fileFieldName="avatar"
            bucket="avatars"
            pathSpec={{ kind: "avatar" }}
            showSubmitButton={false}
          >
            <FileInputButton name="avatar" accept="image/*" required label="Choisir une photo" autoSubmit compress />
          </DirectUploadForm>
        </div>

        <form action={updateClientProfile} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Nom complet</label>
            <input name="fullName" defaultValue={profile?.full_name || ""} required className="w-full rounded-lg border border-gray-300 p-2" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Téléphone</label>
            <input name="phone" defaultValue={profile?.phone || ""} className="w-full rounded-lg border border-gray-300 p-2" />
          </div>
          <CountryAndCitySelect initialCountry={profile?.country || ""} initialCity={profile?.city || ""} />
          <button type="submit" className="mt-2 rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark">
            Enregistrer
          </button>
        </form>

        <div className="mt-8 border-t border-gray-100 pt-6">
          <p className="font-heading font-bold text-ink">Mon dossier</p>
          <a
            href="/api/export-data"
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-bold text-ink hover:bg-gray-200"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" />
            </svg>
            Télécharger mon dossier
          </a>
        </div>
      </div>
    );
  }

  if (profile?.role !== "artisan") {
    redirect("/dashboard");
  }

  const { data: artisan } = await supabase
    .from("artisan_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: photos } = await supabase
    .from("artisan_photos")
    .select("*")
    .eq("artisan_id", user.id)
    .order("created_at", { ascending: false });

  const { data: adminNotes } = await supabase
    .from("artisan_admin_notes")
    .select("*")
    .eq("artisan_id", user.id)
    .order("created_at", { ascending: false });

  const selectedServices = artisan?.services || [];
  const selectedMobilityCities = artisan?.mobility_cities || [];

  const completionStats = {
    hasAvatar: Boolean(profile?.avatar_url),
    bioWordCount: countWords(artisan?.bio),
    photoCount: photos?.length || 0,
  };
  const missingRequirements = getMissingRequirements(completionStats);
  const showMissingNotice = isNewProfile(artisan?.created_at) && missingRequirements.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ProfileCompletionIntro />

      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Mon profil</h1>
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-brand">✨ {artisan?.profile_completion_points || 0} points</span>
          <Link href="/dashboard/infos" className="text-sm font-medium text-brand hover:underline">
            Voir mes infos →
          </Link>
        </div>
      </div>

      {showMissingNotice && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Profil pas encore visible aux clients : ajoutez {missingRequirements.join(", ")}.
        </p>
      )}
      <Link
        href={`/artisans/${user.id}`}
        target="_blank"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-bold text-ink hover:bg-gray-200"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Aperçu de mon profil, tel qu'un client le voit
      </Link>

      {adminNotes && adminNotes.length > 0 && (
        <div className="mt-4 rounded-lg bg-brand-light p-4 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-dark">
            Remarques de l'équipe TCHolding-Immo
          </p>
          <div className="mt-2 flex flex-col gap-2">
            {adminNotes.map((n) => (
              <div key={n.id} className="rounded-lg bg-white p-3 text-sm">
                <p className="text-ink">{n.note}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(n.created_at).toLocaleDateString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {searchParams?.success && (
        <p className="mt-4 rounded-lg bg-forest-light p-3 text-sm text-forest">
          Profil mis à jour avec succès.
        </p>
      )}
      {searchParams?.error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {searchParams.error}
        </p>
      )}

      {/* Photo de profil */}
      <section className="mt-6">
        <h2 className="font-heading text-lg font-bold text-brand">Photo de profil</h2>
        <div className="mt-3 flex items-center gap-4">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${profile.avatar_url}?v=${Date.now()}`}
              alt="Photo de profil"
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 font-heading text-xl font-bold text-gray-400">
              {profile?.full_name?.slice(0, 2).toUpperCase()}
            </div>
          )}
          <DirectUploadForm
            finalizeAction={uploadAvatar}
            fileFieldName="avatar"
            bucket="avatars"
            pathSpec={{ kind: "avatar" }}
            showSubmitButton={false}
          >
            <FileInputButton name="avatar" accept="image/*" required label="Choisir une photo" autoSubmit compress />
          </DirectUploadForm>
        </div>
      </section>

      <form action={updateArtisanProfile} className="mt-8 flex flex-col gap-8">
        {/* ------------------------------------------------------ */}
        <section>
          <h2 className="font-heading text-lg font-bold text-brand">Profil visible par les clients</h2>

          <div className="mt-4 flex flex-col gap-4">
            <TradeAndServices initialTrade={artisan?.trade || ""} initialServices={selectedServices} />

            <div>
              <label className="mb-2 block text-sm font-medium">Mobilité</label>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="mobilityScope"
                    value="all"
                    defaultChecked={artisan?.mobility_scope === "all"}
                  />
                  Disponible partout en Côte d'Ivoire
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="mobilityScope"
                    value="selected"
                    defaultChecked={artisan?.mobility_scope !== "all"}
                  />
                  Villes spécifiques uniquement
                </label>
              </div>
              <div className="mt-2">
                <CitySelect
                  cities={CI_CITIES}
                  name="mobilityCities"
                  multiple
                  defaultValues={selectedMobilityCities}
                  placeholder="Ajouter une ville..."
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Description (visible sur votre profil)</label>
              <textarea
                name="bio"
                rows={6}
                defaultValue={artisan?.bio || ""}
                placeholder="ex : Maçon depuis 8 ans, j'ai dirigé la construction de 12 villas à Abidjan et Bingerville, dont une maison à étage de 180m². Je travaille avec une équipe de 4 personnes et je livre toujours dans les délais convenus avec le client..."
                className="w-full rounded-lg border border-gray-300 p-2"
              />
              <p className="mt-1 text-xs text-gray-500">
                Au moins un petit paragraphe (pas de description trop courte comme « maçon sérieux »).
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Années d'expérience</label>
              <input
                type="number"
                name="yearsExperience"
                min="0"
                defaultValue={artisan?.years_experience || 0}
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Facteurs qui jouent dans votre tarif</label>
              <textarea
                name="pricingInfo"
                rows={2}
                defaultValue={artisan?.pricing_info || ""}
                placeholder="ex: mon tarif dépend surtout de la surface du chantier, du nombre d'étages et de la complexité des finitions demandées"
                className="w-full rounded-lg border border-gray-300 p-2"
              />
            </div>
          </div>
        </section>

        <button
          type="submit"
          className="rounded-lg bg-brand py-3 font-heading font-bold text-white hover:bg-brand-dark"
        >
          Enregistrer mon profil
        </button>
      </form>

      {/* ------------------------------------------------------ */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-brand">Photos et vidéos de réalisations</h2>
          <span className="text-xs text-gray-500">{photos?.length || 0}/5</span>
        </div>

        {photos && photos.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <div key={p.id} className="relative">
                {p.media_type === "video" ? (
                  <video src={p.photo_url} className="h-24 w-full rounded-lg object-cover" muted />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.photo_url} alt={p.caption || ""} className="h-24 w-full rounded-lg object-cover" />
                )}
                <form action={deleteArtisanPhoto} className="absolute right-1 top-1">
                  <input type="hidden" name="photoId" value={p.id} />
                  <button type="submit" className="rounded-full bg-black/60 px-1.5 text-xs text-white">✕</button>
                </form>
              </div>
            ))}
          </div>
        )}

        {(photos?.length || 0) < 5 && (
          <DirectUploadForm
            finalizeAction={addArtisanPhoto}
            fileFieldName="photo"
            bucket="artisan-photos"
            multiple
            maxFiles={MAX_REALISATION_PHOTOS - (photos?.length || 0)}
            pathSpec={{ kind: "artisanPhoto" }}
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            submitLabel="Ajouter"
            submitClassName="shrink-0 rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-dark"
          >
            <FileInputButton name="photo" accept="image/*,video/*" multiple required label="Choisir des photos ou vidéos" className="flex-1" compress />
            <input
              name="caption"
              placeholder="Légende (optionnel, appliquée à toutes)"
              className="flex-1 rounded-lg border border-gray-300 p-2 text-sm"
            />
          </DirectUploadForm>
        )}
      </section>
    </div>
  );
}
