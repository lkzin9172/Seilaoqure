require("dotenv").config();
const { REST, Routes } = require("discord.js");
const { commands } = require("./commands");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error("Configure DISCORD_TOKEN e CLIENT_ID nas variáveis de ambiente.");
  process.exit(1);
}
const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

(async () => {
  try {
    const route = GUILD_ID
      ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
      : Routes.applicationCommands(CLIENT_ID);
    await rest.put(route, { body: commands });
    console.log(`Comandos registrados ${GUILD_ID ? "no servidor de teste" : "globalmente"}.`);
  } catch (error) {
    console.error("Falha ao registrar comandos:", error);
    process.exit(1);
  }
})();
