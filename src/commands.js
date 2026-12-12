const {
  SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, EmbedBuilder
} = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("configbot")
    .setDescription("Abre seu painel privado de segurança do bot.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("permitirbot")
    .setDescription("Autoriza um bot a permanecer no servidor.")
    .addUserOption(option =>
      option.setName("bot").setDescription("Selecione o bot que será autorizado.").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(command => command.toJSON());

function panel(config) {
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("🛡️ Central de Segurança")
    .setDescription(
      "Este painel é privado: somente você consegue ver esta mensagem.\\n\\n" +
      `**Expulsar bots novos:** ${config.autoKickBots ? "🟢 ATIVADO" : "🔴 DESATIVADO"}\\n` +
      `**Filtro de contas recentes:** ${config.antiNewAccounts ? "🟢 ATIVADO" : "🔴 DESATIVADO"}\\n` +
      `**Idade mínima:** ${config.minAccountAgeDays} dias\\n` +
      `**Canal de segurança:** ${config.securityChannelId ? "Configurado" : "Não configurado"}\\n\\n` +
      "Use os botões abaixo para alterar as opções. O filtro de contas recentes é apenas uma heurística; ele não comprova que uma conta seja falsa ou roubada."
    )
    .setFooter({ text: "Discord Guard • Proteção e auditoria" });

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("guard_toggle_bots").setLabel("Ativar/desativar expulsão de bots").setStyle(config.autoKickBots ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("guard_toggle_new").setLabel("Ativar/desativar filtro de contas").setStyle(config.antiNewAccounts ? ButtonStyle.Success : ButtonStyle.Secondary)
  );
  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("guard_age_3").setLabel("3 dias").setStyle(config.minAccountAgeDays === 3 ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("guard_age_7").setLabel("7 dias").setStyle(config.minAccountAgeDays === 7 ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("guard_age_14").setLabel("14 dias").setStyle(config.minAccountAgeDays === 14 ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("guard_refresh").setLabel("Atualizar").setStyle(ButtonStyle.Primary)
  );
  return { embeds: [embed], components: [row1, row2] };
}

module.exports = { commands, panel };
