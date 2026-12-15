// /oracle — pose une question, l'entite emet une prophetie, ET la resout
// TOUTE SEULE quelques jours plus tard (voir brain.js) sans qu'on la relance.
// Concept inedit : une prediction qui se juge elle-meme dans le temps.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");
const textgen = require("../core/textgen");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("oracle")
    .setDescription("Demande une prophetie a l'entite. Elle se resoudra d'elle-meme plus tard.")
    .addStringOption((opt) =>
      opt.setName("question").setDescription("Ta question pour l'oracle").setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt
        .setName("delai_heures")
        .setDescription("Dans combien d'heures la prophetie se resoudra (defaut 72)")
        .setMinValue(1)
        .setMaxValue(720)
    ),

  async execute(interaction) {
    const question = interaction.options.getString("question");
    const delaiHeures = interaction.options.getInteger("delai_heures") || 72;
    const texte = textgen.genererProphetie(question);

    const g = db.guild(interaction.guildId);
    g.prophecies.push({
      id: `${Date.now()}`,
      question,
      texte,
      auteurId: interaction.user.id,
      auteurTag: interaction.user.username,
      channelId: interaction.channelId,
      creeAt: Date.now(),
      echeance: Date.now() + delaiHeures * 3600 * 1000,
      resolue: false,
    });
    db.save();

    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle("🔮 L'oracle parle")
      .setDescription(`> ${question}\n\n${texte}`)
      .setFooter({ text: `Cette prophetie se resoudra d'elle-meme dans ${delaiHeures}h.` });
    await interaction.reply({ embeds: [embed] });
  },
};
