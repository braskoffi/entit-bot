"use strict";

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { REST, Routes } = require("discord.js");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error("DISCORD_TOKEN et CLIENT_ID sont requis dans .env");
  process.exit(1);
}

const commandsDir = path.join(__dirname, "commands");
const commands = [];
for (const file of fs.readdirSync(commandsDir).filter((f) => f.endsWith(".js"))) {
  const commande = require(path.join(commandsDir, file));
  if (commande?.data) commands.push(commande.data.toJSON());
}

const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

(async () => {
  try {
    const route = GUILD_ID
      ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
      : Routes.applicationCommands(CLIENT_ID);

    console.log(`Deploiement de ${commands.length} commande(s)${GUILD_ID ? " (serveur de test)" : " (global)"} ...`);
    await rest.put(route, { body: commands });
    console.log("Commandes deployees avec succes.");
  } catch (e) {
    console.error("Echec du deploiement :", e);
  }
})();
