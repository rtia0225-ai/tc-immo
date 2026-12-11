import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TrustBanner from "@/components/TrustBanner";
import ConstructionWizard from "@/components/ConstructionWizard";
import RevealOnScroll from "@/components/RevealOnScroll";
import { NEW_PROFILE_REQUIREMENTS_SINCE } from "@/lib/profileCompletion";
import { CI_CITIES, CONSTRUCTION_SERVICES, HOUSE_TYPES, RECOMMENDATION_OPTIONS } from "@/lib/constants";
import CitySelect from "@/components/CitySelect";
import { firstNameOnly, tradeLabel } from "@/lib/displayName";
import { getMarket } from "@/lib/market";

// Texte du hero selon l'offre détectée (Côte d'Ivoire / diaspora, cf.
// demande de Rose du 2026-12-08). Prévaut sur le contenu enregistré dans
// "Contenu du site" côté admin, qui ne gère pas encore cette distinction.
const HERO_SUBTITLE = "Des professionnels sélectionnés, chaque étape tracée.";

const HERO_TEXT = {
  ci: {
    title: "Construisez en Côte d'Ivoire, en toute sécurité",
    subtitle: HERO_SUBTITLE,
  },
  diaspora: {
    title: "Construisons en Côte d'Ivoire depuis l'étranger de manière sécurisée",
    subtitle: HERO_SUBTITLE,
  },
};

// Reprend, condensé en 1 ou 2 phrases courtes par étape, le texte déjà
// écrit et validé sur la page "Comment ça marche" (section "Le parcours
// client"), pour ne jamais avoir deux explications différentes du même
// parcours (cf. demande de Rose du 2026-12-08).
const STEPS = [
  {
    n: 1,
    title: "Choisissez vos prestataires",
    text: "Recherchez un professionnel vérifié par métier et par ville, et consultez son profil (réalisations, tarifs, avis). Échangez avec lui avant de démarrer.",
    image: "/etapes/etape1.jpg",
  },
  {
    n: 2,
    title: "Démarrez votre projet",
    text: "Validez ensemble un échéancier de paiement en plusieurs étapes. Un abonnement mensuel s'active pour toute la durée du projet.",
    image: "/etapes/etape2.avif",
  },
  {
    n: 3,
    title: "Payez en toute confiance",
    text: "Chaque paiement n'est débloqué qu'une fois l'étape réellement validée. Rien n'est versé sur simple promesse.",
    image: "/etapes/etape3.avif",
  },
  {
    n: 4,
    title: "Suivez vos travaux à distance",
    text: "Suivez l'avancement depuis votre espace, où que vous soyez. Ajoutez d'autres professionnels au projet à tout moment si besoin.",
    image: "/etapes/etape4.avif",
  },
];

export default async function HomePage() {
  const supabase = createClient();

  const market = getMarket();
  const heroTitle = HERO_TEXT[market].title;
  const heroSubtitle = HERO_TEXT[market].subtitle;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let viewerIsTester = false;
  if (user) {
    const { data: viewerProfile } = await supabase.from("profiles").select("is_tester").eq("id", user.id).maybeSingle();
    viewerIsTester = !!viewerProfile?.is_tester;
  }

  // Les comptes "professionnels de test" n'apparaissent en vitrine que pour
  // un compte testeur connecté — jamais pour un vrai client ou un visiteur
  // (demande de Rose du 2026-12-08, qui revient sur le choix du 2026-12-06).
  let artisansQuery = supabase
    .from("artisan_profiles")
    .select(`id, trade, is_verified, years_experience, services, mobility_scope, created_at, profile_requirements_met, profiles!inner ( full_name, city, avatar_url, approval_status, is_test_bot )`)
    .eq("is_suspended", false)
    .eq("profiles.approval_status", "approved")
    // Un profil créé à partir du 10/12/2026 doit avoir complété son profil
    // (photo, description, photos de réalisations — cf.
    // lib/profileCompletion.js) pour apparaître ici ; les professionnels
    // déjà inscrits avant cette date ne sont jamais masqués rétroactivement.
    .or(`created_at.lt.${NEW_PROFILE_REQUIREMENTS_SINCE},profile_requirements_met.eq.true`);

  if (!viewerIsTester) {
    artisansQuery = artisansQuery.eq("profiles.is_test_bot", false);
  }

  const { data: allArtisans } = await artisansQuery.order("is_verified", { ascending: false });

  // Mélange en alternance par métier (1 maçon, 1 architecte, 1
  // géomètre...), pour qu'un seul métier très représenté ne truste pas
  // à lui seul la mise en avant de l'accueil.
  const byTrade = new Map();
  for (const a of allArtisans || []) {
    if (!byTrade.has(a.trade)) byTrade.set(a.trade, []);
    byTrade.get(a.trade).push(a);
  }
  const buckets = Array.from(byTrade.values());
  const mixed = [];
  let bucketIndex = 0;
  while (mixed.length < (allArtisans?.length || 0)) {
    for (const bucket of buckets) {
      if (bucketIndex < bucket.length) mixed.push(bucket[bucketIndex]);
    }
    bucketIndex += 1;
  }
  const artisans = mixed.slice(0, 6);

  return (
    <div>
      {/* Hero plein écran : photo en fond, titre, simulateur et recherche
          réunis dans le même bloc, la première impression ne doit pas
          être coupée. */}
      <section className="relative flex min-h-[86svh] flex-col overflow-hidden bg-white sm:min-h-[640px] lg:min-h-[720px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-elephants.jpg"
          alt="Savane en Côte d'Ivoire"
          className="absolute inset-0 h-full w-full origin-center animate-kenburns object-cover object-[center_25%] motion-reduce:animate-none sm:object-center"
        />
        {/* Teinte orangée du coucher de soleil, pour que la photo garde le
            même ton chaud quel que soit le recadrage selon la taille
            d'écran (sur mobile, le cadrage resserré montre moins le ciel
            orangé que sur ordinateur). */}
        <div className="absolute inset-0 bg-orange-600/20 mix-blend-overlay" />
        {/* Voile sombre sur toute la photo (plus présent qu'un simple
            dégradé en haut, cf. demande de Rose du 10/12/2026 : le hero
            "frappait trop aux yeux", surtout sur téléphone, une fois le
            contenu allégé). */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/60" />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-4 py-10 text-white sm:justify-center sm:gap-8 sm:py-14">
          <div className="flex max-w-2xl gap-4 animate-heroIn motion-reduce:animate-none">
            <div className="mt-1.5 w-1 shrink-0 self-stretch rounded-full bg-brand" aria-hidden="true" />
            <div>
              <h1 className="font-heading text-[1.4rem] font-extrabold leading-[1.2] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-5xl">
                {heroTitle}
              </h1>
              <p className="mt-3 max-w-md text-sm text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:mt-4 sm:text-lg">
                {heroSubtitle}
              </p>
            </div>
          </div>

          {/* Bouton + question au-dessus, positionné au milieu de l'espace
              restant grâce à justify-between sur le conteneur parent
              (demande de Rose du 10/12/2026). */}
          <div className="w-full animate-heroIn motion-reduce:animate-none [animation-delay:150ms]">
            <ConstructionWizard />
          </div>

          {/* Bandeau de recherche : un seul encadré blanc carré (pas
              arrondi), les 4 champs sur une ligne, un peu plus bas
              (demande de Rose du 10/12/2026). */}
          <div className="w-full max-w-4xl animate-heroIn motion-reduce:animate-none [animation-delay:300ms]">
            <form
              action="/artisans"
              className="flex items-center divide-x divide-gray-200 overflow-x-auto bg-white shadow-xl"
            >
              <div className="min-w-0 flex-1 px-3 py-1.5 sm:px-4 sm:py-2.5">
                <label className="block truncate text-[8px] font-semibold uppercase tracking-wide text-gray-400 sm:text-[11px]">Métier</label>
                <select name="trade" defaultValue="" className="w-full truncate border-0 bg-transparent p-0 text-[11px] font-medium text-ink focus:outline-none sm:mt-0.5 sm:text-sm">
                  <option value="">Tous</option>
                  {CONSTRUCTION_SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 flex-1 px-3 py-1.5 sm:px-4 sm:py-2.5">
                <label className="block truncate text-[8px] font-semibold uppercase tracking-wide text-gray-400 sm:text-[11px]">Type de bien</label>
                <select name="house_type" defaultValue="" className="w-full truncate border-0 bg-transparent p-0 text-[11px] font-medium text-ink focus:outline-none sm:mt-0.5 sm:text-sm">
                  <option value="">Tous</option>
                  {HOUSE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 flex-1 px-3 py-1.5 sm:px-4 sm:py-2.5">
                <label className="block truncate text-[8px] font-semibold uppercase tracking-wide text-gray-400 sm:text-[11px]">Ville</label>
                <CitySelect
                  cities={CI_CITIES}
                  name="city"
                  placeholder="Toutes"
                  inputClassName="w-full truncate border-0 bg-transparent p-0 text-[11px] font-medium text-ink focus:outline-none sm:mt-0.5 sm:text-sm"
                />
              </div>
              <div className="min-w-0 flex-1 px-3 py-1.5 sm:px-4 sm:py-2.5">
                <label className="block truncate text-[8px] font-semibold uppercase tracking-wide text-gray-400 sm:text-[11px]">Recommandation</label>
                <select name="recommendation" defaultValue="" className="w-full truncate border-0 bg-transparent p-0 text-[11px] font-medium text-ink focus:outline-none sm:mt-0.5 sm:text-sm">
                  <option value="">Toute la liste</option>
                  {RECOMMENDATION_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                aria-label="Rechercher"
                className="m-1 flex shrink-0 items-center justify-center bg-brand p-2.5 text-white transition-transform duration-200 hover:scale-110 hover:bg-brand-dark active:scale-95"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Professionnels vérifiés */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <RevealOnScroll>
          <div className="flex items-end justify-between">
            <h2 className="font-heading text-2xl font-bold text-ink">Professionnels vérifiés</h2>
            <Link href="/artisans" className="text-sm font-semibold text-brand hover:underline">
              Voir tous les profils
            </Link>
          </div>
        </RevealOnScroll>

        {!artisans || artisans.length === 0 ? (
          <p className="mt-6 text-gray-500">Aucun professionnel pour le moment.</p>
        ) : (
          <div className="mt-6 flex gap-5 overflow-x-auto pb-2 scrollbar-hide">
            {artisans.map((a, i) => {
              const firstName = firstNameOnly(a.profiles?.full_name);
              return (
                <RevealOnScroll key={a.id} variant="pop" delay={i * 80} className="shrink-0">
                <Link
                  href={`/artisans/${a.id}`}
                  className="group block w-64 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/20 hover:shadow-card-hover"
                >
                  <div className="relative">
                    {a.profiles?.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`${a.profiles.avatar_url}?v=${Date.now()}`}
                        alt={firstName}
                        className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-40 w-full items-center justify-center bg-brand-light text-brand">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                        </svg>
                      </div>
                    )}
                    {a.is_verified && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                    )}
                  </div>

                  <div className="p-3.5">
                    <p className="font-heading line-clamp-1 text-sm font-bold text-brand">{firstName}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                        <path d="M3 7.5 12 3l9 4.5M4.5 10v9h15v-9" />
                      </svg>
                      <span className="line-clamp-1">{tradeLabel(a.trade, a.profiles?.is_test_bot)}</span>
                    </p>
                    {a.years_experience ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7v5l3 2" />
                        </svg>
                        {a.years_experience} an{a.years_experience > 1 ? "s" : ""} d&apos;expérience
                      </p>
                    ) : null}
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                        <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <span className="line-clamp-1">
                        {a.profiles?.city || "Côte d'Ivoire"}
                        {a.mobility_scope === "all" && " · Partout"}
                      </span>
                    </p>

                    {a.services && a.services.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.services.slice(0, 2).map((s) => (
                          <span key={s} className="rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-medium text-brand">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
                </RevealOnScroll>
              );
            })}
          </div>
        )}
      </section>

      {/* Comment ça marche */}
      <section className="border-t border-gray-100 bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <RevealOnScroll>
            <h2 className="font-heading text-2xl font-bold text-ink">Comment ça marche</h2>
            <p className="mt-1 text-sm text-gray-600">Vous gérez vos travaux, nous gérons la sécurité.</p>
          </RevealOnScroll>

          <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
            {STEPS.map((step, i) => (
              <RevealOnScroll key={step.n} delay={i * 120} className="relative">
                <RevealOnScroll variant="clip" delay={i * 120 + 100} className="relative block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={step.image}
                    alt={step.title}
                    className="h-40 w-full rounded-lg object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded bg-brand px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                    Étape {String(step.n).padStart(2, "0")}
                  </span>
                </RevealOnScroll>
                <p className="font-heading mt-3 text-base font-bold leading-snug text-ink">{step.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{step.text}</p>

                {(i === 0 || i === 2) && (
                  <svg
                    width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    className="absolute -right-7 top-16 hidden text-gray-300 sm:block"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                )}
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <TrustBanner />
    </div>
  );
}
