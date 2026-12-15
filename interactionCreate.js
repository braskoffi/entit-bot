"use strict";

module.exports = {
  name: "interactionCreate",
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const commande = interaction.client.commands.get(interaction.commandName);
    if (!commande) return;

    try {
      await commande.execute(interaction);
    } catch (e) {
      console.error(`[commande:${interaction.commandName}]`, e);
      const payload = { content: "Un incident est survenu pendant l'execution de cette commande.", ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  },
};
