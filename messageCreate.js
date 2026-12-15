// A chaque message humain :
//  - met a jour l'humeur collective (mood engine)
//  - alimente l'empreinte emotionnelle de l'auteur
//  - alimente la memoire de style de son "double" (si active)
//  - petite chance de generer un objet d'heritage
"use strict";

const db = require("../core/db");
const mood = require("../core/mood");
const sentiment = require("../core/sentiment");

const MAX_MESSAGES_MEMOIRE = 60;
const MAX_HISTORIQUE_SENTIMENT = 200;
const CHANCE_OBJET = 0.05; // 5% de chance par message

const NOMS_OBJETS_GENERIQUES = [
  "fragment de silence", "echo oublie", "caillou tiede", "plume grise",
  "reflet casse", "souvenir flou", "etincelle eteinte", "ruban denoue",
];

function extraireMotCle(texte) {
  const mots = texte.split(/\s+/).filter((m) => /^[a-zA-Zàâäéèêëïîôöùûüç]{4,12}$/.test(m));
  if (mots.length === 0) return null;
  return mots[Math.floor(Math.random() * mots.length)];
}

module.exports = {
  name: "messageCreate",
  async execute(message) {
    if (message.author.bot || !message.guildId) return;
    const texte = message.content || "";
    if (!texte.trim()) return;

    // 1. humeur collective
    const score = sentiment.scoreTexte(texte);
    if (score !== 0) {
      mood.influencer(message.guildId, score, 0.03);
    }

    // 2. empreinte emotionnelle personnelle
    const u = db.user(message.author.id);
    u.sentimentHistory.push({ valeur: score, ts: Date.now() });
    if (u.sentimentHistory.length > MAX_HISTORIQUE_SENTIMENT) {
      u.sentimentHistory = u.sentimentHistory.slice(-MAX_HISTORIQUE_SENTIMENT);
    }

    // 3. memoire de style pour /double (seulement si active, respecte l'opt-in)
    if (u.doubleActive) {
      u.lastMessages.push(texte.slice(0, 200));
      if (u.lastMessages.length > MAX_MESSAGES_MEMOIRE) {
        u.lastMessages = u.lastMessages.slice(-MAX_MESSAGES_MEMOIRE);
      }
    }

    // 4. heritage passif
    if (Math.random() < CHANCE_OBJET) {
      const motCle = extraireMotCle(texte);
      const nom = motCle
        ? `${motCle} de ${message.author.username}`
        : NOMS_OBJETS_GENERIQUES[Math.floor(Math.random() * NOMS_OBJETS_GENERIQUES.length)];
      u.inventory.push({ nom, ts: Date.now() });
    }

    db.save();
  },
};
