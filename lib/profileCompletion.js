// Système de points de complétion de profil professionnel (demande de
// Rose du 10/12/2026, inspirée des profils "boostés" du type de ceux
// qu'elle connaît sur d'autres plateformes) : une photo de profil, une
// vraie description et des photos de réalisations donnent des points, qui
// servent ensuite à choisir les "3 recommandations de notre part"
// (app/artisans/page.js), plutôt que seulement l'ancienneté déclarée.
//
// Deux usages des mêmes seuils minimums :
// - ils comptent pour 0 point tant qu'ils ne sont pas atteints ;
// - ET, pour les professionnels inscrits à partir de
//   NEW_PROFILE_REQUIREMENTS_SINCE seulement, un profil qui ne les
//   atteint pas n'apparaît pas dans les vitrines publiques (accueil,
//   recherche) — cf. app/page.js et app/artisans/page.js. Les
//   professionnels déjà inscrits avant cette date ne sont jamais masqués
//   rétroactivement : ils gagnent juste moins de points.
//
// Les points eux-mêmes (profile_completion_points) sont calculés et
// stockés ici ET en base (migration add_profile_completion_points, pour
// le calcul initial sur les profils existants) : les deux doivent rester
// cohérents si ces seuils changent.

import { BIO_EXAMPLES } from "@/lib/constants";

export const MIN_BIO_WORDS = 30;
export const MIN_REALISATION_PHOTOS_REQUIRED = 2;

// Minimum de mots exigé pour la description, calé sur la longueur de
// l'exemple affiché pour le métier choisi (demande de Rose du
// 14/12/2026 : ne plus accepter une description en une ou deux
// phrases — il faut au moins autant de mots que l'exemple montré).
export function minBioWordsForTrade(trade) {
  const example = BIO_EXAMPLES[trade] || BIO_EXAMPLES.default;
  return countWords(example);
}

export const NEW_PROFILE_REQUIREMENTS_SINCE = "2026-12-10T00:00:00Z";

export function isNewProfile(createdAt) {
  if (!createdAt) return false;
  return new Date(createdAt).getTime() >= new Date(NEW_PROFILE_REQUIREMENTS_SINCE).getTime();
}

export function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// 20 points pour la photo de profil (tout ou rien), jusqu'à 30 pour la
// description (1 point tous les 3 mots, plafonné), 8 par photo de
// réalisation jusqu'à 5 (= 40 points max). Total max ~90.
export function computeProfileCompletionPoints({ hasAvatar, bioWordCount = 0, photoCount = 0 }) {
  const avatarPoints = hasAvatar ? 20 : 0;
  const bioPoints = Math.min(Math.floor(bioWordCount / 3), 30);
  const photoPoints = Math.min(photoCount, 5) * 8;
  return avatarPoints + bioPoints + photoPoints;
}

export function meetsMinimumRequirements({ hasAvatar, bioWordCount = 0, photoCount = 0 }) {
  return Boolean(hasAvatar) && bioWordCount >= MIN_BIO_WORDS && photoCount >= MIN_REALISATION_PHOTOS_REQUIRED;
}

// Libellés compacts des éléments manquants, pour un affichage en une
// ligne dans "Mon profil" — jamais un paragraphe explicatif (consigne de
// Rose).
export function getMissingRequirements({ hasAvatar, bioWordCount = 0, photoCount = 0 }) {
  const missing = [];
  if (!hasAvatar) missing.push("une photo de profil");
  if (bioWordCount < MIN_BIO_WORDS) missing.push("une description plus complète");
  if (photoCount < MIN_REALISATION_PHOTOS_REQUIRED) {
    missing.push(`au moins ${MIN_REALISATION_PHOTOS_REQUIRED} photos de réalisations`);
  }
  return missing;
}
