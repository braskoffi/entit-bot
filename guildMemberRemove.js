// Quand un membre quitte, son heritage est redistribue AUTOMATIQUEMENT,
// sans qu'aucune commande ne soit necessaire. C'est la partie "/heritage"
// qui rend ce depart visible et vivant pour le reste du serveur.
"use strict";

const { EmbedBuilder } = require("discord.js");
const db = require("../core/db");

module.exports = {
  name: "guildMemberRemove",
  async execute(member) {
    const u = db.user(member.id);
    if (!u.inventory || u.inventory.length === 0) return;

    const g = db.guild(member.guild.id);
    const membresRestants = member.guild.members.cache.filter((m) => !m.user.bot && m.id !== member.id);
    if (membresRestants.size === 0) return;

    const destinataires = Array.from(membresRestants.values());
    const dons = [];
    for (const objet of u.inventory) {
      const heureux = destinataires[Math.floor(Math.random() * destinataires.length)];
      const destUser = db.user(heureux.id);
      destUser.inventory.push({ nom: objet.nom, ts: Date.now(), herite: true, de: member.user.username });
      dons.push({ objet: objet.nom, a: heureux.user.username });
    }

    u.inventory = [];
    g.heritageLog.unshift({ ts: Date.now(), de: member.user.username, dons });
    g.heritageLog = g.heritageLog.slice(0, 50);
    db.save();

    if (g.ambianceChannelId) {
      const canal = await member.client.channels.fetch(g.ambianceChannelId).catch(() => null);
      if (canal && canal.isTextBased()) {
        const liste = dons.slice(0, 10).map((d) => `• **${d.objet}** → ${d.a}`).join("\n");
        const embed = new EmbedBuilder()
          .setColor(0xd35400)
          .setTitle("🎒 Un heritage se transmet")
          .setDescription(`${member.user.username} a quitte le serveur. Son heritage se disperse :\n\n${liste}`);
        await canal.send({ embeds: [embed] }).catch(() => {});
      }
    }
  },
};
