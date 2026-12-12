require("dotenv").config();
const {
  Client, GatewayIntentBits, ChannelType, PermissionsBitField
} = require("discord.js");
const { getGuildConfig, saveGuildConfig } = require("./config");
const { commands, panel } = require("./commands");
const { handleNewMember, sendLog } = require("./security");

if (!process.env.DISCORD_TOKEN) {
  console.error("ERRO: defina DISCORD_TOKEN nas variáveis de ambiente.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

async function ensureSecurityChannel(guild, config) {
  let channel = config.securityChannelId
    ? await guild.channels.fetch(config.securityChannelId).catch(() => null)
    : null;

  if (!channel) {
    channel = await guild.channels.create({
      name: "🔒・segurança",
      type: ChannelType.GuildText,
      topic: "Canal automático de avisos e registros do Discord Guard.",
      permissionOverwrites: [
        { id: guild.roles.everyone.id, deny: [PermissionsBitField.Flags.SendMessages] },
        { id: client.user.id, allow: [
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.EmbedLinks,
          PermissionsBitField.Flags.ReadMessageHistory
        ]}
      ]
    });
    config.securityChannelId = channel.id;
    saveGuildConfig(guild.id, config);
    await channel.send(
      "🔒 **Canal de segurança do servidor**\\n" +
      "Não envie mensagens neste canal. Ele é reservado aos avisos automáticos do bot. " +
      "Somente a equipe autorizada pode visualizar e acompanhar os registros."
    );
  }
  return channel;
}

client.once("ready", async () => {
  console.log(`Discord Guard conectado como ${client.user.tag}`);
  for (const guild of client.guilds.cache.values()) {
    const config = getGuildConfig(guild.id);
    try { await ensureSecurityChannel(guild, config); }
    catch (error) { console.error(`Não consegui preparar canal em ${guild.id}:`, error.message); }
  }
});

client.on("guildCreate", async guild => {
  try {
    const config = getGuildConfig(guild.id);
    await ensureSecurityChannel(guild, config);
  } catch (error) {
    console.error("Erro ao criar canal:", error);
  }
});

client.on("guildMemberAdd", handleNewMember);

client.on("interactionCreate", async interaction => {
  if (interaction.isChatInputCommand()) {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({ content: "Você precisa da permissão **Gerenciar servidor**.", ephemeral: true });
    }

    if (interaction.commandName === "configbot") {
      await interaction.deferReply({ ephemeral: true });
      const config = getGuildConfig(interaction.guildId);
      try {
        const channel = await ensureSecurityChannel(interaction.guild, config);
        await interaction.editReply({
          content: `Canal de segurança: ${channel}. Este painel é visível somente para você.`,
          ...panel(getGuildConfig(interaction.guildId))
        });
      } catch (error) {
        await interaction.editReply("Não consegui criar o canal. Confira se o bot tem **Gerenciar canais** e **Enviar mensagens**.");
      }
    }

    if (interaction.commandName === "permitirbot") {
      const user = interaction.options.getUser("bot", true);
      if (!user.bot) return interaction.reply({ content: "Selecione uma conta de bot, não uma conta de usuário.", ephemeral: true });
      const config = getGuildConfig(interaction.guildId);
      if (!config.allowedBots.includes(user.id)) config.allowedBots.push(user.id);
      saveGuildConfig(interaction.guildId, config);
      return interaction.reply({ content: `✅ **${user.tag}** foi adicionado à lista de bots autorizados.`, ephemeral: true });
    }
  }

  if (interaction.isButton() && interaction.customId.startsWith("guard_")) {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({ content: "Você não tem permissão para alterar a segurança.", ephemeral: true });
    }
    const config = getGuildConfig(interaction.guildId);
    switch (interaction.customId) {
      case "guard_toggle_bots": config.autoKickBots = !config.autoKickBots; break;
      case "guard_toggle_new": config.antiNewAccounts = !config.antiNewAccounts; break;
      case "guard_age_3": config.minAccountAgeDays = 3; break;
      case "guard_age_7": config.minAccountAgeDays = 7; break;
      case "guard_age_14": config.minAccountAgeDays = 14; break;
      case "guard_refresh": break;
    }
    saveGuildConfig(interaction.guildId, config);
    return interaction.update(panel(config));
  }
});

client.on("error", error => console.error("Discord client error:", error));
process.on("unhandledRejection", error => console.error("Promise rejeitada:", error));

client.login(process.env.DISCORD_TOKEN);
