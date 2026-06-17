const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');

module.exports = {
  name: 'config',
  aliases: ['setup', 'settings'],
  description: 'Configure bot settings for this server',
  category: 'Config',
  usage: '<welcome|autorole|modlog|prefix> [value]',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3,
  async execute(message, args) {
    const sub = args[0]?.toLowerCase();

    if (!sub) {
      const guildCfg = db.getGuild(message.guild.id);
      return message.reply({ embeds: [embeds.info('Server Config',
        `**Welcome Channel:** ${guildCfg.welcome?.channelId ? `<#${guildCfg.welcome.channelId}>` : 'Not set'}\n` +
        `**Auto Role:** ${guildCfg.autorole ? `<@&${guildCfg.autorole}>` : 'Not set'}\n` +
        `**Mod Log:** ${guildCfg.modlog ? `<#${guildCfg.modlog}>` : 'Not set'}\n` +
        `**Prefix:** \`${message.client.prefix}\`\n\n` +
        `Use \`-config <setting> <value>\` to change settings.`
      )] });
    }

    // WELCOME CHANNEL
    if (sub === 'welcome') {
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [embeds.error('No Channel', 'Mention a channel. E.g. `-config welcome #welcome`')] });
      const msg = args.slice(2).join(' ') || 'Welcome {user} to **{server}**! You are member #{count}.';
      db.setGuild(message.guild.id, 'welcome', { channelId: channel.id, message: msg });
      return message.reply({ embeds: [embeds.success('Welcome Set', `Welcome messages will be sent to ${channel}.\n\nVariables: \`{user}\`, \`{server}\`, \`{count}\`, \`{username}\``)] });
    }

    // AUTOROLE
    if (sub === 'autorole') {
      const role = message.mentions.roles.first();
      if (!role) {
        db.setGuild(message.guild.id, 'autorole', null);
        return message.reply({ embeds: [embeds.success('Autorole Disabled', 'Auto role has been removed.')] });
      }
      if (role.managed) return message.reply({ embeds: [embeds.error('Invalid Role', 'Cannot assign bot-managed roles.')] });
      db.setGuild(message.guild.id, 'autorole', role.id);
      return message.reply({ embeds: [embeds.success('Autorole Set', `New members will receive ${role}.`)] });
    }

    // MOD LOG
    if (sub === 'modlog') {
      const channel = message.mentions.channels.first();
      if (!channel) {
        db.setGuild(message.guild.id, 'modlog', null);
        return message.reply({ embeds: [embeds.success('Modlog Disabled', 'Mod log has been removed.')] });
      }
      db.setGuild(message.guild.id, 'modlog', channel.id);
      return message.reply({ embeds: [embeds.success('Modlog Set', `Mod actions will be logged in ${channel}.`)] });
    }

    // PREFIX
    if (sub === 'prefix') {
      const newPrefix = args[1];
      if (!newPrefix) return message.reply({ embeds: [embeds.error('No Prefix', 'Provide a new prefix. E.g. `-config prefix !`')] });
      if (newPrefix.length > 5) return message.reply({ embeds: [embeds.error('Too Long', 'Prefix must be 5 characters or less.')] });
      message.client.prefix = newPrefix;
      db.setGuild(message.guild.id, 'prefix', newPrefix);
      return message.reply({ embeds: [embeds.success('Prefix Updated', `New prefix is \`${newPrefix}\``)] });
    }

    // WARN THRESHOLDS
    if (sub === 'warnthreshold') {
      const count = parseInt(args[1]);
      const action = args[2]?.toLowerCase();
      if (isNaN(count) || !['kick', 'ban'].includes(action))
        return message.reply({ embeds: [embeds.error('Invalid', 'Usage: `-config warnthreshold 3 kick` or `5 ban`')] });
      const thresholds = db.getGuildKey(message.guild.id, 'warnThresholds') || {};
      thresholds[count] = action;
      db.setGuild(message.guild.id, 'warnThresholds', thresholds);
      return message.reply({ embeds: [embeds.success('Threshold Set', `At **${count}** warnings, users will be **${action}ned**.`)] });
    }

    message.reply({ embeds: [embeds.error('Unknown Setting', 'Valid settings: `welcome`, `autorole`, `modlog`, `prefix`, `warnthreshold`')] });
  }
};
