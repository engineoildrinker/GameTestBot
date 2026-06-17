const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');

module.exports = {
  name: 'ban',
  description: 'Ban a member from the server',
  category: 'Moderation',
  usage: '<@user> [days] [reason]',
  permissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Mention a user to ban.\nUsage: `-ban @user [days] [reason]`')] });
    if (!member.bannable) return message.reply({ embeds: [embeds.error('Cannot Ban', 'I cannot ban this member. Check role hierarchy.')] });
    if (member.id === message.author.id) return message.reply({ embeds: [embeds.error('Invalid', 'You cannot ban yourself.')] });

    let days = 0;
    let reason = args.slice(1).join(' ');
    if (args[1] && !isNaN(args[1])) {
      days = Math.min(7, parseInt(args[1]));
      reason = args.slice(2).join(' ') || 'No reason provided';
    } else {
      reason = args.slice(1).join(' ') || 'No reason provided';
    }

    await member.ban({ deleteMessageDays: days, reason: `${message.author.tag}: ${reason}` });

    // Log it
    logMod(message.guild, 'ban', member.user, message.author, reason);

    // DM user
    member.user.send({ embeds: [embeds.mod(`You were banned from ${message.guild.name}`, `**Reason:** ${reason}\n**Moderator:** ${message.author.tag}`)] }).catch(() => {});

    message.reply({ embeds: [embeds.mod('Member Banned', `**User:** ${member.user.tag}\n**Reason:** ${reason}\n**Delete Messages:** ${days} days`)] });
  }
};

function logMod(guild, action, target, mod, reason) {
  const logChannelId = db.getGuildKey(guild.id, 'modlog');
  if (!logChannelId) return;
  const channel = guild.channels.cache.get(logChannelId);
  if (!channel) return;
  const { EmbedBuilder } = require('discord.js');
  const colors = { ban: 0xED4245, kick: 0xFEE75C, mute: 0xEB459E, warn: 0xFF7518, unban: 0x57F287, unmute: 0x57F287 };
  const icons = { ban: '🔨', kick: '👢', mute: '🔇', warn: '⚠️', unban: '✅', unmute: '🔊' };
  channel.send({ embeds: [new EmbedBuilder()
    .setColor(colors[action] || 0x5865F2)
    .setTitle(`${icons[action] || '📋'} ${action.toUpperCase()}`)
    .addFields(
      { name: 'User', value: `${target.tag} (${target.id})`, inline: true },
      { name: 'Moderator', value: `${mod.tag}`, inline: true },
      { name: 'Reason', value: reason },
    ).setTimestamp()] }).catch(() => {});
}

module.exports.logMod = logMod;
