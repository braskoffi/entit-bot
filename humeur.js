// /humeur — affiche l'humeur collective en direct. Pas un gadget : cette
// valeur influence reellement les pensees autonomes du bot (brain.js).
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const mood = require("../core/mood");

module.exports = {
  data: new SlashCommandBuilder().setName("humeur").setDescription("Affiche l'humeur collective actuelle du serveur"),

  async execute(interaction) {
    const etat = mood.etat(interaction.guildId);
    const pourcentage = Math.round(((etat.valeur + 1) / 2) * 100);

    const embed = new EmbedBuilder()
      .setColor(etat.couleur)
      .setTitle(`${etat.emoji} Humeur du serveur : ${etat.label}`)
      .setDescription(
        `Niveau : **${pourcentage}%**\n\nCette humeur evolue avec vos messages et vos rituels, et influence directement ce que l'entite dit lorsqu'elle s'exprime toute seule.`
      );
    await interaction.reply({ embeds: [embed] });
  },
};
