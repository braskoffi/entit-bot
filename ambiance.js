// /ambiance ici — designe le canal ou l'entite vivra (pensees spontanees,
// propheties, capsules). Sans ca, le bot reste "muet" en autonome.
"use strict";

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const db = require("../core/db");
const brain = require("../core/brain");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ambiance")
    .setDescription("Designe ce canal comme le lieu de vie autonome de l'entite")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const g = db.guild(interaction.guildId);
    const nouveau = !g.ambianceChannelId;
    g.ambianceChannelId = interaction.channelId;
    db.save();

    if (nouveau) {
      brain.planifierProchaineVie(interaction.client, interaction.guildId);
    }

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setDescription(
        `✨ Ce canal est desormais le lieu ou l'entite vivra : pensees spontanees, propheties resolues et capsules temporelles s'y manifesteront d'elles-memes.`
      );
    await interaction.reply({ embeds: [embed] });
  },
};
