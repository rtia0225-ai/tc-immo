"use client";

import { useState } from "react";

// Barème provisoire du coût du chef de chantier et de son équipe (gros
// œuvre), à valider par les chefs de chantier partenaires. Aucun barème de
// main-d'œuvre du gros œuvre n'est publié en Côte d'Ivoire : seuls le
// chef de chantier, l'ouvrier qualifié et le manœuvre viennent de sources
// (offres d'emploi, guides prix 2026) ; la taille de l'équipe, sa
// répartition par finition et l'évolution de la durée selon la surface
// sont estimées. Constantes faciles à modifier.
const CHEF = [500000, 750000]; // chef de chantier, FCFA/mois (Abidjan 2026)
const QUALIF = {
  eco: [100000, 150000],
  std: [150000, 200000],
  haut: [200000, 250000],
}; // maçon / ferrailleur / coffreur qualifié, FCFA/mois, selon la finition
const MANOEUVRE = 104000; // 4 000 FCFA/jour × 26 jours
const TEAM_REF = 4;
const SURF_REF = 200;
const MONTHS_REF = [4, 6]; // ~4 ouvriers qualifiés + 4 manœuvres, 4 à 6 mois, pour ~200 m²
const EUR_TO_FCFA = 655.957;

const FLOOR_OPTIONS = [
  { value: 0, label: "Plain-pied" },
  { value: 1, label: "R+1" },
  { value: 2, label: "R+2" },
  { value: 3, label: "R+3" },
  { value: 4, label: "R+4 et plus" },
];
const ROOM_OPTIONS = [1, 2, 3, 4, 5, 6, 8].map((n) => ({
  value: n,
  label: n === 8 ? "7 et plus" : String(n),
}));
const FINISH_OPTIONS = [
  { value: "eco", label: "Économique" },
  { value: "std", label: "Standard" },
  { value: "haut", label: "Haut standing" },
];

function formatFcfa(n) {
  return Math.round(n).toLocaleString("fr-FR");
}
function roundTo10k(n) {
  return Math.round(n / 10000) * 10000;
}

// Petit encart "ordre de prix" affiché uniquement sur le profil public d'un
// chef de chantier (jamais les autres métiers) : 4 questions, un bouton,
// une seule fourchette affichée (le coût du chef de chantier ET de toute
// son équipe — maçons, ferrailleurs, coffreurs, manœuvres — pas de détail
// par ouvrier). Matériaux non compris.
export default function ChefDeChantierFeeSimulator() {
  const [floors, setFloors] = useState(1);
  const [rooms, setRooms] = useState(3);
  const [finish, setFinish] = useState("std");
  const [surface, setSurface] = useState("");
  const [result, setResult] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();

    const levels = floors + 1;
    const surfaceValue = Number(surface);
    const totalSurface =
      surfaceValue >= 20 ? surfaceValue * levels : (40 + rooms * 30) * (finish === "haut" ? 1.25 : 1);

    const k = Math.sqrt(totalSurface / SURF_REF);
    const monthsLow = Math.max(2, Math.round(MONTHS_REF[0] * k));
    const monthsHigh = Math.max(3, Math.round(MONTHS_REF[1] * k));
    const teamSize = Math.max(2, Math.round(TEAM_REF * k));
    const qualif = QUALIF[finish];

    const monthlyLow = CHEF[0] + teamSize * qualif[0] + teamSize * MANOEUVRE;
    const monthlyHigh = CHEF[1] + teamSize * qualif[1] + teamSize * MANOEUVRE;

    const low = roundTo10k(monthsLow * monthlyLow);
    const high = roundTo10k(monthsHigh * monthlyHigh);

    setResult({ low, high, monthsLow, monthsHigh, teamSize });
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-gray-600">Nombre d&apos;étages</p>
          <div className="mt-1 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Nombre d'étages">
            {FLOOR_OPTIONS.map((o) => (
              <label
                key={o.value}
                className={`flex cursor-pointer items-center justify-center rounded-md border px-1 py-2 text-center text-[11px] font-semibold leading-tight ${
                  floors === o.value ? "border-brand bg-brand-light text-brand-dark" : "border-gray-200 text-gray-500"
                }`}
              >
                <input
                  type="radio"
                  name="sim-cdc-floors"
                  value={o.value}
                  checked={floors === o.value}
                  onChange={() => setFloors(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="sim-cdc-rooms" className="text-xs font-semibold text-gray-600">
            Nombre de chambres
          </label>
          <select
            id="sim-cdc-rooms"
            value={rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-gray-200 px-2.5 py-2 text-sm"
          >
            {ROOM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-600">Niveau de finition</p>
          <div className="mt-1 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Niveau de finition">
            {FINISH_OPTIONS.map((o) => (
              <label
                key={o.value}
                className={`flex cursor-pointer items-center justify-center rounded-md border px-1.5 py-2 text-center text-[11px] font-semibold leading-tight ${
                  finish === o.value ? "border-brand bg-brand-light text-brand-dark" : "border-gray-200 text-gray-500"
                }`}
              >
                <input
                  type="radio"
                  name="sim-cdc-finish"
                  value={o.value}
                  checked={finish === o.value}
                  onChange={() => setFinish(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="sim-cdc-surface" className="text-xs font-semibold text-gray-600">
            Surface habitable d&apos;un niveau <span className="font-normal text-gray-400">(facultatif)</span>
          </label>
          <input
            id="sim-cdc-surface"
            type="number"
            inputMode="numeric"
            min="20"
            max="5000"
            placeholder="Ex. 150 m²"
            value={surface}
            onChange={(e) => setSurface(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-200 px-2.5 py-2 text-sm"
          />
          <p className="mt-0.5 text-[11px] text-gray-400">La surface de la maison, pas celle du terrain.</p>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
        >
          Simuler
        </button>
      </form>

      {result && (
        <div className="mt-4 overflow-hidden rounded-lg border border-brand">
          <div className="flex items-center justify-between gap-2 bg-brand px-3 py-1.5 text-xs font-bold text-white">
            <span>Chef de chantier + équipe</span>
            <span>Gros œuvre</span>
          </div>
          <div className="bg-brand-light p-3.5">
            <p className="font-heading text-2xl font-bold leading-tight text-brand">
              {formatFcfa(result.low)} à {formatFcfa(result.high)} FCFA
            </p>
            <p className="text-xs text-gray-500">
              soit environ {formatFcfa(result.low / EUR_TO_FCFA)} à {formatFcfa(result.high / EUR_TO_FCFA)} €
            </p>
            <p className="mt-2.5 border-t border-dashed border-brand/30 pt-2.5 text-xs text-gray-600">
              Pour le chef de chantier et son équipe ({result.teamSize} ouvriers qualifiés + {result.teamSize}{" "}
              manœuvres), sur {result.monthsLow} à {result.monthsHigh} mois de gros œuvre.
            </p>
            <p className="mt-2 text-[11px] text-gray-400">
              Ce montant couvre le chef de chantier et son équipe pour le gros œuvre, pas le matériel. Les autres
              métiers qui interviennent ensuite (menuisier, carreleur...) ne sont pas inclus non plus : il faut
              prévoir ces coûts en plus. Estimation indicative.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
