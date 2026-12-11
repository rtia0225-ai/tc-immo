import { createClient } from "@/lib/supabase/server";
import RevealSection from "@/components/RevealSection";
import {
  IconSearch, IconChat, IconContract, IconLayers, IconGauge,
  IconShieldCheck, IconFolder, IconMilestones, IconSignal, IconHandshake,
} from "@/components/HowItWorksIcons";

const STEP_ICONS = [IconSearch, IconLayers, IconChat, IconContract, IconLayers, IconGauge];

function matchSecurityIcon(title) {
  const t = title.toLowerCase();
  if (t.includes("vérifi")) return IconShieldCheck;
  if (t.includes("document") || t.includes("traçabilité") || t.includes("gestion")) return IconFolder;
  if (t.includes("paiement") || t.includes("échelonn")) return IconMilestones;
  if (t.includes("distance") || t.includes("suivi")) return IconSignal;
  if (t.includes("assurance")) return IconShieldCheck;
  if (t.includes("partenaire")) return IconHandshake;
  return IconShieldCheck;
}

// Sépare "1. texte" en (numéro, texte), sinon renvoie null.
function parseNumberedItem(paragraph) {
  const match = paragraph.match(/^(\d+)\.\s*(.+)$/s);
  if (!match) return null;
  return { number: match[1], text: match[2] };
}

// Sépare "**Titre**\ntexte" en (titre, texte), sinon renvoie null.
function parseTitledItem(paragraph) {
  const match = paragraph.match(/^\*\*([^*]+)\*\*\s*\n?\s*(.*)$/s);
  if (!match) return null;
  return { title: match[1], text: match[2] };
}

function TimelineSection({ title, body }) {
  const paragraphs = body.split(/\n\s*\n/);
  const items = paragraphs.map(parseNumberedItem).filter(Boolean);
  const intro = items.length === 0 ? paragraphs : [];

  return (
    <RevealSection>
      <h2 className="font-heading text-2xl font-bold text-ink">{title}</h2>
      {intro.length > 0 && (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">{intro[0]}</p>
      )}

      <div className="relative mt-8 pl-2">
        {/* Ligne de cotation verticale, pointillée, façon plan technique */}
        <div className="absolute left-[19px] top-2 bottom-2 w-px border-l border-dashed border-forest-light" />
        <div className="flex flex-col gap-8">
          {items.map((item, i) => {
            const Icon = STEP_ICONS[i % STEP_ICONS.length];
            return (
              <div key={item.number} className="relative flex gap-5">
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-heading text-sm font-bold text-white shadow-card">
                  {item.number}
                </div>
                <div className="flex-1 pt-1.5">
                  <div className="flex items-start gap-2">
                    <Icon className="mt-0.5 shrink-0 text-forest/70" />
                    <p className="text-sm leading-relaxed text-gray-700">{item.text}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </RevealSection>
  );
}

function matchProfessionalImage(title) {
  const t = title.toLowerCase();
  if (t.includes("géomètre") || t.includes("topographe")) return "/professions/geometre.png";
  if (t.includes("architecte")) return "/professions/architecte.avif";
  if (t.includes("technicien")) return "/professions/technicien.jpg";
  return "/professions/macon.webp";
}

function ProfessionalsSection({ title, body }) {
  const paragraphs = body.split(/\n\s*\n/);
  const items = paragraphs.map(parseTitledItem).filter(Boolean);
  const intro = items.length === 0 ? paragraphs : paragraphs.slice(0, paragraphs.length - items.length);

  return (
    <RevealSection>
      <h2 className="font-heading text-2xl font-bold text-ink">{title}</h2>
      {intro.map((p, i) => (
        <p key={i} className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">{p}</p>
      ))}

      <div className="mt-8 flex flex-col gap-12">
        {items.map((item, i) => {
          const reversed = i % 2 === 1;
          return (
            <div
              key={item.title}
              className={`flex flex-col gap-6 sm:items-center sm:gap-8 ${reversed ? "sm:flex-row-reverse" : "sm:flex-row"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={matchProfessionalImage(item.title)}
                alt={item.title}
                className="h-56 w-full rounded-lg object-cover sm:h-72 sm:w-[45%]"
              />
              <div className="sm:flex-1">
                <p className="font-heading text-xl font-bold text-ink">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </RevealSection>
  );
}

function SecuritySection({ title, body }) {
  const paragraphs = body.split(/\n\s*\n/);
  const items = paragraphs.map(parseTitledItem).filter(Boolean);
  const intro = items.length === 0 ? paragraphs : paragraphs.slice(0, paragraphs.length - items.length);

  return (
    <RevealSection>
      <h2 className="font-heading text-2xl font-bold text-ink">{title}</h2>
      {intro.map((p, i) => (
        <p key={i} className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">{p}</p>
      ))}

      <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = matchSecurityIcon(item.title);
          return (
            <div key={item.title} className="flex gap-3 border-t border-gray-100 pt-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-white shadow-card">
                <Icon />
              </div>
              <div>
                <p className="font-heading font-bold text-ink">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </RevealSection>
  );
}

// Sections encore inconnues (ajoutées par l'admin plus tard) : rendu
// simple, cohérent avec le reste, sans mise en forme spécifique.
function GenericSection({ title, body }) {
  const paragraphs = body.split(/\n\s*\n/);
  return (
    <RevealSection>
      <h2 className="font-heading text-2xl font-bold text-ink">{title}</h2>
      {paragraphs.map((p, i) => (
        <p key={i} className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">{p}</p>
      ))}
    </RevealSection>
  );
}

// La mise en forme dépend de l'ordre : 1 = parcours (chronologie),
// 2 = professionnels (fiches), 3 = sécurité (bandeau). Au-delà, rendu
// générique pour que toute section ajoutée depuis l'admin reste lisible.
function pickLayout(orderIndex) {
  if (orderIndex === 1) return TimelineSection;
  if (orderIndex === 2) return ProfessionalsSection;
  if (orderIndex === 3) return SecuritySection;
  return GenericSection;
}

export const metadata = {
  title: "Comment ça marche",
  description: "Le parcours client, le rôle de chaque professionnel (géomètre, architecte, technicien BTP) et les garanties de sécurité de TCHolding-Immo, expliqués simplement.",
};

export default async function CommentCaMarchePage() {
  const supabase = createClient();
  const { data: sections } = await supabase
    .from("page_sections")
    .select("*")
    .eq("page", "comment-ca-marche")
    .order("order_index", { ascending: true });

  return (
    <div>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/headers/comment-ca-marche.jpg"
          alt="Chantier de construction"
          className="h-72 w-full object-cover sm:h-96"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        {/* Crédit gardé dans le code, plus affiché (demande de Rose du 11/12/2026). */}
        <p className="hidden absolute bottom-1.5 right-2 text-[9px] text-white/70">
          bearfotos / Freepik
        </p>
        <div className="absolute inset-x-0 bottom-0 px-4 pb-6">
          <div className="mx-auto max-w-6xl">
            <h1 className="font-heading text-3xl font-bold leading-tight text-white sm:text-4xl">
              Comment ça marche
            </h1>
            <p className="mt-3 text-justify text-sm leading-relaxed text-white/90 sm:text-base">
              Construire depuis loin n'a rien d'évident. Voici, étape par étape, comment TCHolding-Immo rend ça possible, et pourquoi vous pouvez avoir confiance à chaque instant.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-16">
          {(sections || []).map((s) => {
            const Layout = pickLayout(s.order_index);
            return <Layout key={s.id} title={s.title} body={s.body} />;
          })}
          {(!sections || sections.length === 0) && (
            <p className="text-sm text-gray-500">Contenu à venir.</p>
          )}
        </div>
      </div>
    </div>
  );
}
