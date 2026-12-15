"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder().setName("manuel").setDescription("Explique les commandes inedites de l'entite"),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("📜 Manuel de l'entite")
      .setDescription(
        "Ce bot n'attend pas qu'on lui parle : une fois installe sur ton serveur, il vit tout seul."
      )
      .addFields(
        { name: "/ambiance ici", value: "Designe le canal ou l'entite vivra (pensees spontanees, propheties, capsules)." },
        { name: "/humeur", value: "Humeur collective du serveur, construite a partir de vos messages." },
        { name: "/reve generer | journal", value: "L'entite reve a partir de vos conversations, et garde un journal." },
        { name: "/oracle", value: "Demande une prophetie. Elle se resout TOUTE SEULE plus tard." },
        { name: "/capsule", value: "Scelle un message qui s'ouvrira tout seul a une date future." },
        { name: "/rituel demarrer | contribuer | etat", value: "Rituel collectif qui modifie reellement l'humeur du serveur." },
        { name: "/empreinte", value: "Ton aura emotionnelle, construite passivement par tes messages." },
        { name: "/double activer | invoquer | desactiver", value: "Un echo genere a partir de ta propre facon d'ecrire." },
        { name: "/heritage", value: "Objets accumules passivement, transmis automatiquement si tu quittes le serveur." },
        { name: "/duel-emotionnel", value: "Un pierre-feuille-ciseaux d'emotions, avec recits generes." }
      )
      .setFooter({ text: "Aucune de ces commandes n'a besoin d'etre relancee pour que l'entite continue d'agir." });
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
