// /empreinte — ton "aura" emotionnelle, construite automatiquement a partir
// de TES messages (voir events/messageCreate.js), sans aucune action requise.
// Concept inedit : un profil emotionnel passif et visuel par utilisateur.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");

function moyenneRecente(historique, fenetreMs) {
  const maintenant = Date.now();
  const recents = (historique || []).filter((h) => maintenant - h.ts <= fenetreMs);
  if (recents.length === 0) return null;
  const somme = recents.reduce((acc, h) => acc + h.valeur, 0);
  return somme / recents.length;
}

function barre(valeur) {
  // valeur entre -1 et 1 -> barre visuelle de 10 blocs
  const total = 10;
  const position = Math.round(((valeur + 1) / 2) * total);
  let out = "";
  for (let i = 0; i < total; i++) {
    out += i === position ? "🔺" : "▬";
  }
  return out;
}

function auraEmoji(valeur) {
  if (valeur <= -0.5) return "🖤 Aura sombre";
  if (valeur <= -0.15) return "🔵 Aura froide";
  if (valeur < 0.15) return "⚪ Aura neutre";
  if (valeur < 0.5) return "🟡 Aura chaleureuse";
  return "🌸 Aura rayonnante";
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("empreinte")
    .setDescription("Affiche ton empreinte emotionnelle, batie passivement par tes messages")
    .addUserOption((opt) =>
      opt.setName("utilisateur").setDescription("Voir l'empreinte de quelqu'un d'autre")
    ),

  async execute(interaction) {
    const cible = interaction.options.getUser("utilisateur") || interaction.user;
    const u = db.user(cible.id);

    if (!u.sentimentHistory || u.sentimentHistory.length === 0) {
      return interaction.reply({
        content: `${cible.id === interaction.user.id ? "Tu n'as" : "Cette personne n'a"} pas encore assez parle pour avoir une empreinte emotionnelle.`,
        ephemeral: true,
      });
    }

    const court = moyenneRecente(u.sentimentHistory, 3 * 24 * 3600 * 1000) ?? 0;
    const long = moyenneRecente(u.sentimentHistory, 30 * 24 * 3600 * 1000) ?? 0;

    const embed = new EmbedBuilder()
      .setColor(0x1abc9c)
      .setTitle(`${auraEmoji(court)} — Empreinte de ${cible.username}`)
      .addFields(
        { name: "Tendance recente (3 jours)", value: barre(court), inline: false },
        { name: "Tendance de fond (30 jours)", value: barre(long), inline: false }
      )
      .setFooter({ text: `Construite a partir de ${u.sentimentHistory.length} messages analyses, passivement.` });

    await interaction.reply({ embeds: [embed] });
  },
};
