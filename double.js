// /double — active un "echo" genere a partir de TA propre facon d'ecrire
// (mini chaine de Markov sur tes messages). Le bot peut ensuite, de temps en
// temps et tout seul, faire "parler" ton double dans le fil d'ambiance.
// Concept inedit : un double genere de toi-meme, pas un chatbot generique.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");
const textgen = require("../core/textgen");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("double")
    .setDescription("Gere ton double genere a partir de ta propre facon d'ecrire")
    .addSubcommand((sc) => sc.setName("activer").setDescription("Active ton double (utilise tes messages futurs)"))
    .addSubcommand((sc) => sc.setName("desactiver").setDescription("Desactive ton double et oublie ses donnees"))
    .addSubcommand((sc) => sc.setName("invoquer").setDescription("Fait parler ton double maintenant, a partir de ce qu'il a deja appris")),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const u = db.user(interaction.user.id);

    if (sub === "activer") {
      u.doubleActive = true;
      db.save();
      return interaction.reply({
        content: "🪞 Ton double est active. A partir de maintenant, il apprend silencieusement ta facon d'ecrire a partir de tes messages dans ce serveur.",
        ephemeral: true,
      });
    }

    if (sub === "desactiver") {
      u.doubleActive = false;
      u.lastMessages = [];
      db.save();
      return interaction.reply({ content: "🪞 Ton double est desactive et ses donnees ont ete effacees.", ephemeral: true });
    }

    if (sub === "invoquer") {
      if (!u.doubleActive) {
        return interaction.reply({ content: "Ton double n'est pas active. Utilise `/double activer` d'abord.", ephemeral: true });
      }
      const echo = textgen.genererEcho(u.lastMessages);
      if (!echo) {
        return interaction.reply({ content: "Ton double n'a pas encore assez appris de toi. Continue a parler sur le serveur.", ephemeral: true });
      }
      const embed = new EmbedBuilder()
        .setColor(0x95a5a6)
        .setDescription(`🪞 **Double de ${interaction.user.username}** murmure :\n*"${echo}"*`);
      return interaction.reply({ embeds: [embed] });
    }
  },
};
