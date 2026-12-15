// Analyse de sentiment "maison", 100% locale (aucune API externe).
// Lexique francais volontairement simple : suffisant pour faire vivre
// l'humeur du serveur sans dependre de qui que ce soit.
"use strict";

const POSITIFS = [
  "content", "contente", "heureux", "heureuse", "super", "genial", "cool",
  "merci", "bravo", "excellent", "top", "adore", "aime", "marrant", "drole",
  "haha", "lol", "mdr", "ptdr", "magnifique", "parfait", "oui", "yes",
  "gg", "stylé", "stylee", "love", "trop bien", "nice", "sympa", "fier",
  "fiere", "victoire", "gagne", "reussi", "bonheur", "rigole",
];

const NEGATIFS = [
  "triste", "nul", "deteste", "hais", "colere", "enerve", "enervee", "chiant",
  "chiante", "fatigue", "fatiguee", "marre", "galere", "deprime", "deprimee",
  "horrible", "degoute", "degoutee", "pleure", "pleurer", "non", "grave",
  "pathetique", "rage", "dommage", "perdu", "perdre", "echec", "peur",
  "angoisse", "stress", "stressee", "seul", "seule", "mort", "pire",
];

function scoreTexte(texte) {
  if (!texte) return 0;
  const t = texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, ""); // enleve les accents pour matcher plus large

  let score = 0;
  let hits = 0;
  for (const mot of POSITIFS) {
    const m = t.normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (t.includes(mot.normalize("NFD").replace(/[̀-ͯ]/g, ""))) {
      score += 1;
      hits++;
    }
  }
  for (const mot of NEGATIFS) {
    if (t.includes(mot.normalize("NFD").replace(/[̀-ͯ]/g, ""))) {
      score -= 1;
      hits++;
    }
  }
  if (/[!]{2,}/.test(texte)) score += 0.3;
  if (/[?]{2,}/.test(texte)) score -= 0.1;

  if (hits === 0) return 0;
  // normalise entre -1 et 1
  return Math.max(-1, Math.min(1, score / Math.max(2, hits)));
}

module.exports = { scoreTexte };
