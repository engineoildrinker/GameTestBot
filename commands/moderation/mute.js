const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');
const { logMod } = require('./ban');

function parseDuration(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/);
  if (!match) return null;
  const val = parseInt(match[1]);
  const unit = match[2];
  const ms = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return val * ms[unit];
}

module.exports = {
  name: 'mute',
  aliases: ['timeout', 'to'],
  description: 'Timeout a member',
  category: 'Moderation',
  usage: '<@user> <duration: 1m/1h/1d> [reason]',
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Usage: `-mute @user 10m [reason]`')] });
    if (!args[1]) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Provide a duration. E.g. `10m`, `1h`, `2d`')] });

    const duration = parseDuration(args[1]);
    if (!duration) return message.reply({ embeds: [embeds.error('Invalid Duration', 'Use format: `30s`, `10m`, `2h`, `1d`')] });
    if (duration > 28 * 86400000) return message.reply({ embeds: [embeds.error('Too Long', 'Max timeout is 28 days.')] });

    const reason = args.slice(2).join(' ') || 'No reason provided';
    await member.timeout(duration, `${message.author.tag}: ${reason}`);
    logMod(message.guild, 'mute', member.user, message.author, reason);
    member.user.send({ embeds: [embeds.mod(`You were timed out in ${message.guild.name}`, `**Duration:** ${args[1]}\n**Reason:** ${reason}`)] }).catch(() => {});
    message.reply({ embeds: [embeds.mod('Member Timed Out', `**User:** ${member.user.tag}\n**Duration:** ${args[1]}\n**Reason:** ${reason}`)] });
  }
};
