const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');
const { logMod } = require('./ban');

module.exports = {
  name: 'warn',
  description: 'Warn a member',
  category: 'Moderation',
  usage: '<@user> <reason>',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Mention a user to warn.')] });
    const reason = args.slice(1).join(' ');
    if (!reason) return message.reply({ embeds: [embeds.error('No Reason', 'Provide a reason for the warning.')] });

    const warnKey = `warns_${message.guild.id}`;
    const warns = db.read(warnKey);
    if (!warns[member.id]) warns[member.id] = [];
    warns[member.id].push({ reason, mod: message.author.tag, time: Date.now() });
    db.write(warnKey, warns);

    const count = warns[member.id].length;
    logMod(message.guild, 'warn', member.user, message.author, reason);
    member.user.send({ embeds: [embeds.warn(`Warning in ${message.guild.name}`, `**Reason:** ${reason}\n**Total Warnings:** ${count}`)] }).catch(() => {});
    message.reply({ embeds: [embeds.warn('Member Warned', `**User:** ${member.user.tag}\n**Reason:** ${reason}\n**Total Warnings:** ${count}`)] });

    // Auto-punish on thresholds
    const settings = db.getGuildKey(message.guild.id, 'warnThresholds') || {};
    if (settings[count]) {
      const action = settings[count];
      if (action === 'kick' && member.kickable) {
        await member.kick(`Auto-kick: ${count} warnings`);
        message.channel.send({ embeds: [embeds.mod('Auto-Kick', `${member.user.tag} was auto-kicked for reaching ${count} warnings.`)] });
      } else if (action === 'ban' && member.bannable) {
        await member.ban({ reason: `Auto-ban: ${count} warnings` });
        message.channel.send({ embeds: [embeds.mod('Auto-Ban', `${member.user.tag} was auto-banned for reaching ${count} warnings.`)] });
      }
    }
  }
};
