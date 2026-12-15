// Le "cerveau" autonome du bot.
// Une fois connecte, le bot ne se contente pas de repondre aux commandes :
// il agit tout seul, a des intervalles aleatoires et via une tache planifiee,
// sans qu'aucun humain n'ait besoin de taper quoi que ce soit.
"use strict";

const { EmbedBuilder } = require("discord.js");
const cron = require("node-cron");
const db = require("./db");
const mood = require("./mood");
const textgen = require("./textgen");

const MIN_INTERVAL_MS = 25 * 60 * 1000; // 25 min
const MAX_INTERVAL_MS = 90 * 60 * 1000; // 90 min

function intervalAleatoire() {
  return MIN_INTERVAL_MS + Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS);
}

async function envoyerPensee(client, guildId) {
  const g = db.guild(guildId);
  if (!g.ambianceChannelId) return;
  const canal = await client.channels.fetch(g.ambianceChannelId).catch(() => null);
  if (!canal || !canal.isTextBased()) return;

  const etatHumeur = mood.etat(guildId);
  const pensee = textgen.genererPensee(etatHumeur.label);

  const embed = new EmbedBuilder()
    .setColor(etatHumeur.couleur)
    .setDescription(`${etatHumeur.emoji} *${pensee}*`)
    .setFooter({ text: `pensee spontanee • humeur ${etatHumeur.label}` });

  await canal.send({ embeds: [embed] }).catch(() => {});
}

function planifierProchaineVie(client, guildId) {
  const delai = intervalAleatoire();
  setTimeout(async () => {
    try {
      await envoyerPensee(client, guildId);
    } catch (e) {
      console.error("[brain] erreur pensee autonome :", e.message);
    }
    planifierProchaineVie(client, guildId);
  }, delai);
}

async function resoudreProphecies(client) {
  const state = db.all();
  for (const guildId of Object.keys(state.guilds)) {
    const g = state.guilds[guildId];
    if (!g.prophecies || g.prophecies.length === 0) continue;
    const maintenant = Date.now();
    for (const p of g.prophecies) {
      if (p.resolue || p.echeance > maintenant) continue;
      const verdict = textgen.genererVerdict();
      p.resolue = true;
      p.verdict = verdict.label;
      db.save();

      const canal = await client.channels.fetch(p.channelId).catch(() => null);
      if (canal && canal.isTextBased()) {
        const embed = new EmbedBuilder()
          .setColor(0x9b59b6)
          .setTitle(`${verdict.emoji} Une prophetie se resout`)
          .setDescription(
            `> ${p.texte}\n\n**Verdict :** ${verdict.label}\n${verdict.commentaire}`
          )
          .setFooter({ text: `Prophetie demandee par ${p.auteurTag}` });
        await canal.send({ content: `<@${p.auteurId}>`, embeds: [embed] }).catch(() => {});
      }
    }
  }
}

async function ouvrirCapsules(client) {
  const state = db.all();
  for (const guildId of Object.keys(state.guilds)) {
    const g = state.guilds[guildId];
    if (!g.capsules || g.capsules.length === 0) continue;
    const maintenant = Date.now();
    for (const c of g.capsules) {
      if (c.ouverte || c.ouvertureAt > maintenant) continue;
      c.ouverte = true;
      db.save();

      const canal = await client.channels.fetch(c.channelId).catch(() => null);
      if (canal && canal.isTextBased()) {
        const embed = new EmbedBuilder()
          .setColor(0xf1c40f)
          .setTitle("📦 Une capsule temporelle s'ouvre")
          .setDescription(c.message)
          .setFooter({ text: `Scellee par ${c.auteurTag}` });
        await canal.send({ content: `<@${c.auteurId}>`, embeds: [embed] }).catch(() => {});
      }
    }
  }
}

function decayHumeurs() {
  const state = db.all();
  for (const guildId of Object.keys(state.guilds)) {
    mood.decayVersNeutre(guildId, 0.05);
  }
}

function demarrer(client) {
  // vie spontanee : chaque serveur connu recoit son propre rythme
  const state = db.all();
  for (const guildId of Object.keys(state.guilds)) {
    planifierProchaineVie(client, guildId);
  }
  client.on("guildCreate", (g) => {
    db.guild(g.id); // initialise l'entree
    planifierProchaineVie(client, g.id);
  });

  // taches planifiees independantes de toute commande :
  // le bot continue d'agir meme si personne ne lui parle.
  cron.schedule("*/5 * * * *", () => {
    resoudreProphecies(client).catch((e) => console.error("[brain] propheties :", e.message));
    ouvrirCapsules(client).catch((e) => console.error("[brain] capsules :", e.message));
  });

  cron.schedule("0 * * * *", () => {
    decayHumeurs();
  });

  console.log("[brain] l'entite est vivante : pensees spontanees, propheties et capsules actives.");
}

module.exports = { demarrer, envoyerPensee, planifierProchaineVie };
