"use client";

import { useState } from "react";
import {
  CONSTRUCTION_SERVICES,
  NON_SERVICE_TRADES,
  SPECIALTY_SERVICES,
  SPECIALTY_UNRESTRICTED_TRADES,
} from "@/lib/constants";
import TagPicker from "@/components/TagPicker";

export default function TradeAndServices({ initialTrade = "", initialServices = [], onTradeChange }) {
  const [trade, setTrade] = useState(initialTrade);

  const handleTradeChange = (value) => {
    setTrade(value);
    onTradeChange?.(value);
  };

  // Les métiers à part entière de la plateforme (topographe, architecte,
  // ingénieur, géotechnicien, technicien BTP, chef de chantier) ne sont
  // jamais des "services" — ce sont des professions avec leurs propres
  // inscrits. Seuls les corps de métier d'exécution (maçonnerie,
  // plomberie, électricité...) sont de vrais services qu'un professionnel
  // peut proposer en plus de son métier principal.
  const availableServices = CONSTRUCTION_SERVICES.filter((s) => !NON_SERVICE_TRADES.includes(s));

  const isSpecialtyUnrestricted = SPECIALTY_UNRESTRICTED_TRADES.includes(trade);
  const availableSpecialties = isSpecialtyUnrestricted
    ? SPECIALTY_SERVICES
    : SPECIALTY_SERVICES.filter((s) => s === "Suivi de chantier");

  return (
    <>
      <div>
        <label className="mb-1 block text-sm font-medium">Métier principal</label>
        <select
          name="trade"
          required
          value={trade}
          onChange={(e) => handleTradeChange(e.target.value)}
          className="w-full rounded-lg border border-gray-300 p-2"
        >
          <option value="" disabled>Choisir un métier</option>
          {CONSTRUCTION_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Services proposés</label>
        <TagPicker
          options={availableServices}
          name="services"
          initialValues={initialServices.filter((s) => !SPECIALTY_SERVICES.includes(s))}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">
          Prestations spécifiques (en plus de votre métier)
        </label>
        <TagPicker
          options={availableSpecialties}
          name="services"
          initialValues={initialServices.filter((s) => SPECIALTY_SERVICES.includes(s))}
        />
      </div>
    </>
  );
}
