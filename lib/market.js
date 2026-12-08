import { cookies } from "next/headers";

// Lit l'offre à afficher pour la requête en cours : "ci" (Côte d'Ivoire,
// local) ou "diaspora" (étranger). Le cookie est posé par le middleware
// (lib/../middleware.js), détecté par la localisation de la connexion,
// et peut être forcé via ?market=ci ou ?market=diaspora (prévisualisation
// admin). Par défaut (cookie absent, ex. en local), on part sur
// "diaspora" — l'offre historique du site.
export function getMarket() {
  const value = cookies().get("tc_market")?.value;
  return value === "ci" ? "ci" : "diaspora";
}

export function isCiMarket() {
  return getMarket() === "ci";
}
