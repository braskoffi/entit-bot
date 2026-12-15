// /heritage — chaque membre accumule passivement des "objets" nommes
// d'apres ses propres mots (voir events/messageCreate.js). Quand il quitte
// le serveur, son heritage est redistribue tout seul (events/guildMemberRemove.js).
// Concept inedit : un inventaire passif qui se transmet a la communaute.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("heritage")
    .setDescription("Consulte l'inventaire d'objets accumules passivement en discutant")
    .addUserOption((opt) => opt.setName("utilisateur").setDescription("Voir l'heritage de quelqu'un d'autre")),

  async execute(interaction) {
    const cible = interaction.options.getUser("utilisateur") || interaction.user;
    const u = db.user(cible.id);

    if (!u.inventory || u.inventory.length === 0) {
      return interaction.reply({
        content: `${cible.id === interaction.user.id ? "Tu n'as" : "Cette personne n'a"} pas encore d'objets. Ils apparaissent au hasard en discutant.`,
        ephemeral: true,
      });
    }

    const liste = u.inventory.slice(-15).reverse().map((obj) => `• **${obj.nom}**`).join("\n");
    const embed = new EmbedBuilder()
      .setColor(0xd35400)
      .setTitle(`🎒 Heritage de ${cible.username}`)
      .setDescription(liste)
      .setFooter({ text: `${u.inventory.length} objet(s) au total • se transmettent automatiquement si le membre quitte le serveur` });

    await interaction.reply({ embeds: [embed] });
  },
};
