// /rituel — plusieurs membres contribuent des mots pendant une fenetre de
// temps, puis l'entite "forge" un sort collectif qui influence reellement
// l'humeur du serveur (donc le comportement autonome du bot). Concept inedit :
// un rituel multijoueur dont l'effet est mecanique, pas juste cosmetique.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../core/db");
const mood = require("../core/mood");

const DUREE_RITUEL_MS = 3 * 60 * 1000; // 3 minutes pour contribuer

module.exports = {
  data: new SlashCommandBuilder()
    .setName("rituel")
    .setDescription("Lance ou rejoins un rituel collectif qui influence l'humeur du serveur")
    .addSubcommand((sc) =>
      sc.setName("demarrer").setDescription("Demarre un rituel (3 minutes pour contribuer)")
    )
    .addSubcommand((sc) =>
      sc
        .setName("contribuer")
        .setDescription("Ajoute un mot au rituel en cours")
        .addStringOption((opt) =>
          opt.setName("mot").setDescription("Un mot a offrir au rituel").setRequired(true)
        )
    )
    .addSubcommand((sc) => sc.setName("etat").setDescription("Voir l'etat du rituel en cours")),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const g = db.guild(interaction.guildId);

    if (sub === "demarrer") {
      if (g.ritual && Date.now() < g.ritual.finAt) {
        return interaction.reply({ content: "Un rituel est deja en cours. Utilise `/rituel contribuer`.", ephemeral: true });
      }
      g.ritual = { demarrePar: interaction.user.username, debutAt: Date.now(), finAt: Date.now() + DUREE_RITUEL_MS, mots: [] };
      db.save();

      const embed = new EmbedBuilder()
        .setColor(0xeb459e)
        .setTitle("🕯️ Un rituel commence")
        .setDescription(
          `${interaction.user.username} ouvre un rituel collectif.\nTout le monde a **3 minutes** pour offrir un mot avec \`/rituel contribuer\`.\nPlus il y a de mots positifs ou negatifs, plus l'effet sur l'humeur du serveur sera fort.`
        );
      await interaction.reply({ embeds: [embed] });

      setTimeout(async () => {
        await cloturerRituel(interaction);
      }, DUREE_RITUEL_MS);
      return;
    }

    if (sub === "contribuer") {
      if (!g.ritual || Date.now() >= g.ritual.finAt) {
        return interaction.reply({ content: "Aucun rituel en cours. Lance-en un avec `/rituel demarrer`.", ephemeral: true });
      }
      const mot = interaction.options.getString("mot").slice(0, 24);
      g.ritual.mots.push({ mot, par: interaction.user.username });
      db.save();
      return interaction.reply({ content: `🕯️ Ton mot **"${mot}"** rejoint le rituel (${g.ritual.mots.length} mots offerts).`, ephemeral: true });
    }

    if (sub === "etat") {
      if (!g.ritual) {
        return interaction.reply({ content: "Aucun rituel n'a encore ete lance sur ce serveur.", ephemeral: true });
      }
      const restant = Math.max(0, g.ritual.finAt - Date.now());
      const statut = restant > 0 ? `en cours (${Math.ceil(restant / 1000)}s restantes)` : "termine";
      const embed = new EmbedBuilder()
        .setColor(0xeb459e)
        .setTitle("🕯️ Etat du rituel")
        .setDescription(`Statut : **${statut}**\nMots offerts : ${g.ritual.mots.map((m) => `\`${m.mot}\``).join(", ") || "aucun"}`);
      return interaction.reply({ embeds: [embed] });
    }
  },
};

async function cloturerRituel(interaction) {
  const db2 = require("../core/db");
  const g = db2.guild(interaction.guildId);
  if (!g.ritual) return;

  const mots = g.ritual.mots || [];
  const sentiment = require("../core/sentiment");
  let delta = 0;
  for (const m of mots) delta += sentiment.scoreTexte(m.mot);
  if (mots.length > 0) delta = delta / mots.length;

  const nouvelleHumeur = mood.influencer(interaction.guildId, delta || 0.1, 0.5);
  const sigil = mots.length > 0 ? mots.map((m) => m.mot).join(" · ") : "le vide";

  const embed = new EmbedBuilder()
    .setColor(nouvelleHumeur.couleur)
    .setTitle("🕯️ Le rituel se referme")
    .setDescription(
      `**${mots.length}** mots ont ete offerts :\n*${sigil}*\n\nL'humeur du serveur est desormais **${nouvelleHumeur.label}** ${nouvelleHumeur.emoji}.`
    );

  const canal = g.ambianceChannelId
    ? await interaction.client.channels.fetch(g.ambianceChannelId).catch(() => null)
    : interaction.channel;
  if (canal && canal.isTextBased()) {
    await canal.send({ embeds: [embed] }).catch(() => {});
  }

  g.ritual = null;
  db2.save();
}
