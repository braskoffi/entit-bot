// Moteur d'humeur collective par serveur.
// L'humeur n'est pas juste un gadget affiche par une commande :
// elle influence en permanence ce que le "cerveau" autonome du bot
// dit et fait (voir brain.js).
"use strict";

const db = require("./db");

const PALIERS = [
  { max: -0.6, label: "effondree", emoji: "🖤", couleur: 0x2c2f33 },
  { max: -0.25, label: "orageuse", emoji: "⛈️", couleur: 0x5865f2 },
  { max: -0.05, label: "maussade", emoji: "🌫️", couleur: 0x99aab5 },
  { max: 0.05, label: "neutre", emoji: "🌥️", couleur: 0xb9bbbe },
  { max: 0.25, label: "apaisee", emoji: "🌤️", couleur: 0x57f287 },
  { max: 0.6, label: "radieuse", emoji: "☀️", couleur: 0xfee75c },
  { max: 1.01, label: "exaltee", emoji: "✨", couleur: 0xeb459e },
];

function paliersDe(valeur) {
  return PALIERS.find((p) => valeur <= p.max) || PALIERS[PALIERS.length - 1];
}

function etat(guildId) {
  const g = db.guild(guildId);
  const p = paliersDe(g.mood.valeur);
  return { valeur: g.mood.valeur, ...p, updatedAt: g.mood.updatedAt };
}

// deplace l'humeur vers `delta`, avec amortissement (elle ne bascule jamais d'un coup)
function influencer(guildId, delta, poids = 0.08) {
  const g = db.guild(guildId);
  const v = g.mood.valeur + delta * poids;
  g.mood.valeur = Math.max(-1, Math.min(1, v));
  g.mood.updatedAt = Date.now();
  db.save();
  return etat(guildId);
}

// ramene doucement l'humeur vers 0 avec le temps (elle ne reste jamais figee)
function decayVersNeutre(guildId, force = 0.04) {
  const g = db.guild(guildId);
  g.mood.valeur = g.mood.valeur * (1 - force);
  g.mood.updatedAt = Date.now();
  db.save();
}

module.exports = { etat, influencer, decayVersNeutre, paliersDe };
