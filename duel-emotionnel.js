// /duel-emotionnel — pas de points de vie : on se bat avec des EMOTIONS,
// qui ont des forces/faiblesses entre elles (matrice inventee ci-dessous).
// Concept inedit : un "pierre-feuille-ciseaux" emotionnel avec recits generes.
"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

// matrice d'emotions : chaque emotion bat certaines autres, inventee pour ce bot
const EMOTIONS = ["joie", "colere", "melancolie", "espoir", "peur", "fierte"];

const BAT = {
  joie: ["melancolie", "peur"],
  colere: ["peur", "fierte"],
  melancolie: ["fierte", "espoir"],
  espoir: ["colere", "melancolie"],
  peur: ["fierte", "espoir"],
  fierte: ["joie", "colere"],
};

const RECITS = {
  "joie>melancolie": "{a} illumine la tristesse de {b} jusqu'a la dissoudre.",
  "joie>peur": "{a} rit si fort que la peur de {b} n'ose plus rester.",
  "colere>peur": "{a} rugit, et la peur de {b} recule.",
  "colere>fierte": "{a} explose, et l'orgueil de {b} se fissure.",
  "melancolie>fierte": "{a} murmure une verite triste qui fait tomber la fierte de {b}.",
  "melancolie>espoir": "{a} s'installe lentement, et l'espoir de {b} s'eteint doucement.",
  "espoir>colere": "{a} tient bon, et la colere de {b} finit par se calmer.",
  "espoir>melancolie": "{a} refuse d'abandonner, et la melancolie de {b} recule.",
  "peur>fierte": "{a} chuchote un doute, et la fierte de {b} vacille.",
  "peur>espoir": "{a} s'infiltre, et l'espoir de {b} se fissure.",
  "fierte>joie": "{a} regarde {b} de haut, et sa joie retombe.",
  "fierte>colere": "{a} reste de marbre, et la colere de {b} se consume seule.",
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("duel-emotionnel")
    .setDescription("Defie quelqu'un dans un duel d'emotions (pas de points de vie, juste du ressenti)")
    .addUserOption((opt) => opt.setName("adversaire").setDescription("Qui tu defies").setRequired(true))
    .addStringOption((opt) =>
      opt
        .setName("emotion")
        .setDescription("Ton emotion")
        .setRequired(true)
        .addChoices(...EMOTIONS.map((e) => ({ name: e, value: e })))
    ),

  async execute(interaction) {
    const adversaire = interaction.options.getUser("adversaire");
    if (adversaire.id === interaction.user.id) {
      return interaction.reply({ content: "Tu ne peux pas te defier toi-meme. Enfin... pas comme ca.", ephemeral: true });
    }
    if (adversaire.bot) {
      return interaction.reply({ content: "Les bots n'ont pas (encore) d'emotions a opposer.", ephemeral: true });
    }

    const emotionA = interaction.options.getString("emotion");
    const emotionB = pick(EMOTIONS);

    let gagnant, perdant, emotionGagnante, recit;
    if (emotionA === emotionB) {
      const embed = new EmbedBuilder()
        .setColor(0x95a5a6)
        .setTitle("⚖️ Duel d'emotions — egalite")
        .setDescription(`${interaction.user.username} (**${emotionA}**) face a ${adversaire.username} (**${emotionB}**) : les deux emotions se neutralisent. Match nul.`);
      return interaction.reply({ embeds: [embed] });
    }

    if ((BAT[emotionA] || []).includes(emotionB)) {
      gagnant = interaction.user.username;
      perdant = adversaire.username;
      recit = RECITS[`${emotionA}>${emotionB}`];
    } else {
      gagnant = adversaire.username;
      perdant = interaction.user.username;
      recit = RECITS[`${emotionB}>${emotionA}`];
    }

    const texte = recit
      ? recit.replace("{a}", gagnant).replace("{b}", perdant)
      : `${gagnant} l'emporte face a ${perdant}.`;

    const embed = new EmbedBuilder()
      .setColor(0xe67e22)
      .setTitle("⚔️ Duel d'emotions")
      .setDescription(
        `${interaction.user.username} invoque **${emotionA}**.\n${adversaire.username} repond avec **${emotionB}**.\n\n${texte}\n\n🏆 **${gagnant}** l'emporte.`
      );
    await interaction.reply({ embeds: [embed] });
  },
};
