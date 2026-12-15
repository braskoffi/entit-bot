"use strict";

const { ActivityType } = require("discord.js");
const db = require("../core/db");
const brain = require("../core/brain");

module.exports = {
  name: "ready",
  once: true,
  execute(client) {
    console.log(`[entite] connectee en tant que ${client.user.tag}`);

    // initialise une entree pour chaque serveur deja rejoint
    for (const [guildId] of client.guilds.cache) {
      db.guild(guildId);
    }

    client.user.setPresence({
      activities: [{ name: "l'humeur de vos serveurs", type: ActivityType.Watching }],
      status: "online",
    });

    brain.demarrer(client);
  },
};
