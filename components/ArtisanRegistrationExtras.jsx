"use client";

import { useState } from "react";
import TradeAndServices from "@/components/TradeAndServices";
import InterviewSlotPicker from "@/components/InterviewSlotPicker";

export default function ArtisanRegistrationExtras({ interviewSlots, skipInterview }) {
  const [trade, setTrade] = useState("");
  // Un lien d'invitation envoyé par Rose signifie qu'elle a déjà
  // rencontré/validé la personne : pas besoin de repasser par la prise de
  // rendez-vous visio.
  const requiresInterview = !skipInterview && trade && trade !== "Maçonnerie";

  return (
    <>
      <TradeAndServices onTradeChange={setTrade} />
      {requiresInterview && <InterviewSlotPicker slots={interviewSlots} />}
    </>
  );
}
