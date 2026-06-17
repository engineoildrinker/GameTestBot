const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');

const warnings = {
  name: 'warnings',
  aliases: ['warns'],
  description: 'View warnings for a user',
  category: 'Moderation',
  usage: '<@user>',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first() || message.member;
    const warnKey = `warns_${message.guild.id}`;
    const warns = db.read(warnKey);
    const userWarns = warns[member.id] || [];

    if (!userWarns.length) return message.reply({ embeds: [embeds.info('No Warnings', `${member.user.tag} has no warnings.`)] });

    const embed = new EmbedBuilder()
      .setColor(0xFEE75C)
      .setTitle(`⚠️ Warnings for ${member.user.tag}`)
      .setDescription(userWarns.map((w, i) => `**#${i + 1}** — ${w.reason}\n*by ${w.mod} — <t:${Math.floor(w.time / 1000)}:R>*`).join('\n\n'))
      .setFooter({ text: `Total: ${userWarns.length} warning(s)` })
      .setTimestamp();
    message.reply({ embeds: [embed] });
  }
};

const clearwarns = {
  name: 'clearwarns',
  aliases: ['delwarn', 'clearwarn'],
  description: 'Clear all warnings for a user',
  category: 'Moderation',
  usage: '<@user>',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Mention a user.')] });
    const warnKey = `warns_${message.guild.id}`;
    const warns = db.read(warnKey);
    delete warns[member.id];
    db.write(warnKey, warns);
    message.reply({ embeds: [embeds.success('Warnings Cleared', `All warnings for ${member.user.tag} have been removed.`)] });
  }
};

module.exports = warnings;
module.exports.clearwarns = clearwarns;
