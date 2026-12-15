// /capsule — scelle un message qui ne s'ouvrira que plus tard, TOUT SEUL,
// sans qu'aucune commande ne soit re-executee. Autonomie pure.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");

function parseDuree(texte) {
  // formats acceptes : "2j", "3h", "1j12h", "45m"
  const re = /(\d+)\s*(j|h|m)/gi;
  let total = 0;
  let match;
  let trouve = false;
  while ((match = re.exec(texte))) {
    trouve = true;
    const n = parseInt(match[1], 10);
    const unite = match[2].toLowerCase();
    if (unite === "j") total += n * 24 * 3600 * 1000;
    if (unite === "h") total += n * 3600 * 1000;
    if (unite === "m") total += n * 60 * 1000;
  }
  return trouve ? total : null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("capsule")
    .setDescription("Scelle un message qui s'ouvrira tout seul plus tard")
    .addStringOption((opt) =>
      opt.setName("message").setDescription("Le message a sceller").setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("dans")
        .setDescription("Delai avant ouverture, ex: 3j, 12h, 1j6h")
        .setRequired(true)
    ),

  async execute(interaction) {
    const message = interaction.options.getString("message");
    const dansTexte = interaction.options.getString("dans");
    const delaiMs = parseDuree(dansTexte);

    if (!delaiMs || delaiMs < 60 * 1000) {
      return interaction.reply({
        content: "Format de delai invalide. Utilise par exemple `3j`, `12h`, `1j6h` ou `45m`.",
        ephemeral: true,
      });
    }
    if (delaiMs > 365 * 24 * 3600 * 1000) {
      return interaction.reply({ content: "Maximum 1 an.", ephemeral: true });
    }

    const g = db.guild(interaction.guildId);
    const ouvertureAt = Date.now() + delaiMs;
    g.capsules.push({
      id: `${Date.now()}`,
      message,
      auteurId: interaction.user.id,
      auteurTag: interaction.user.username,
      channelId: interaction.channelId,
      scelleeAt: Date.now(),
      ouvertureAt,
      ouverte: false,
    });
    db.save();

    const embed = new EmbedBuilder()
      .setColor(0xf1c40f)
      .setTitle("📦 Capsule scellee")
      .setDescription(
        `Ton message a ete enferme dans le temps.\nIl s'ouvrira de lui-meme ici le **${new Date(
          ouvertureAt
        ).toLocaleString("fr-FR")}**.`
      );
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
