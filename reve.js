// /reve — Le serveur "reve" a partir de ce qui s'y est dit recemment,
// et garde un journal de ses reves passes. Concept inedit : un journal
// de reves collectif genere a partir de la memoire du serveur.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");
const mood = require("../core/mood");
const textgen = require("../core/textgen");

function motsRecents(guildId) {
  // pioche dans les derniers messages memorises de tous les utilisateurs connus
  const state = db.all();
  const mots = [];
  for (const uid of Object.keys(state.users)) {
    for (const m of state.users[uid].lastMessages || []) {
      mots.push(...m.split(/\s+/));
    }
  }
  return mots.filter((m) => /^[a-zA-Zàâäéèêëïîôöùûüç]+$/.test(m));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reve")
    .setDescription("L'entite partage ou consulte les reves du serveur")
    .addSubcommand((sc) =>
      sc.setName("generer").setDescription("Genere un nouveau reve a partir de l'ambiance actuelle")
    )
    .addSubcommand((sc) =>
      sc.setName("journal").setDescription("Affiche les derniers reves enregistres")
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const g = db.guild(interaction.guildId);

    if (sub === "generer") {
      const etatHumeur = mood.etat(interaction.guildId);
      const mots = motsRecents(interaction.guildId);
      const texte = textgen.genererReve(mots, etatHumeur.label);

      g.dreams.unshift({ texte, ts: Date.now(), humeur: etatHumeur.label });
      g.dreams = g.dreams.slice(0, 20);
      db.save();

      const embed = new EmbedBuilder()
        .setColor(etatHumeur.couleur)
        .setTitle("🌙 Le serveur a reve")
        .setDescription(texte)
        .setFooter({ text: `humeur au moment du reve : ${etatHumeur.label}` });
      return interaction.reply({ embeds: [embed] });
    }

    if (sub === "journal") {
      if (!g.dreams || g.dreams.length === 0) {
        return interaction.reply({
          content: "Aucun reve enregistre pour l'instant. Utilise `/reve generer` pour en creer un.",
          ephemeral: true,
        });
      }
      const liste = g.dreams
        .slice(0, 5)
        .map((d, i) => `**${i + 1}.** ${new Date(d.ts).toLocaleDateString("fr-FR")} — ${d.texte}`)
        .join("\n\n");
      const embed = new EmbedBuilder()
        .setColor(0x9b59b6)
        .setTitle("📖 Journal des reves")
        .setDescription(liste);
      return interaction.reply({ embeds: [embed] });
    }
  },
};
