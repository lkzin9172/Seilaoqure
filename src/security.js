const { PermissionsBitField } = require("discord.js");
const { getGuildConfig } = require("./config");

function isTrusted(member) {
  return member.id === member.guild.ownerId ||
    member.permissions.has(PermissionsBitField.Flags.Administrator) ||
    member.permissions.has(PermissionsBitField.Flags.ManageGuild);
}

async function sendLog(guild, config, message) {
  if (!config.securityChannelId) return;
  const channel = await guild.channels.fetch(config.securityChannelId).catch(() => null);
  if (channel?.isTextBased()) {
    await channel.send({ content: message }).catch(() => {});
  }
}

async function handleNewMember(member) {
  const config = getGuildConfig(member.guild.id);
  if (member.user.bot) {
    if (!config.autoKickBots || config.allowedBots.includes(member.id)) return;
    if (isTrusted(member)) return;
    await member.kick("Bot não autorizado: proteção automática do servidor").catch(() => null);
    await sendLog(member.guild, config,
      `🤖 Bot não autorizado detectado: **${member.user.tag}** (\`${member.id}\`). Ação de expulsão solicitada.`);
    return;
  }

  if (!config.antiNewAccounts || isTrusted(member)) return;
  const ageMs = Date.now() - member.user.createdTimestamp;
  const ageDays = ageMs / 86400000;
  const minDays = Number(config.minAccountAgeDays) || 7;

  if (ageDays < minDays) {
    const kicked = await member.kick(
      `Conta com menos de ${minDays} dias: filtro de contas novas`
    ).then(() => true).catch(() => false);

    await sendLog(member.guild, config,
      `${kicked ? "🛡️" : "⚠️"} Conta recente detectada: **${member.user.tag}** (\`${member.id}\`). ` +
      `Idade aproximada: **${Math.floor(ageDays)} dia(s)**. ${kicked ? "Expulsa." : "Não foi possível expulsar; confira as permissões do bot."}`);
  }
}

module.exports = { handleNewMember, sendLog };
