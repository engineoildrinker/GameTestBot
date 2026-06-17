const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const embeds = require('../../utils/embeds');
const { logMod } = require('./ban');

// KICK
const kick = {
  name: 'kick',
  description: 'Kick a member from the server',
  category: 'Moderation',
  usage: '<@user> [reason]',
  permissions: [PermissionFlagsBits.KickMembers],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Mention a user to kick.')] });
    if (!member.kickable) return message.reply({ embeds: [embeds.error('Cannot Kick', 'I cannot kick this member.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    member.user.send({ embeds: [embeds.mod(`You were kicked from ${message.guild.name}`, `**Reason:** ${reason}`)] }).catch(() => {});
    await member.kick(`${message.author.tag}: ${reason}`);
    logMod(message.guild, 'kick', member.user, message.author, reason);
    message.reply({ embeds: [embeds.mod('Member Kicked', `**User:** ${member.user.tag}\n**Reason:** ${reason}`)] });
  }
};

// UNBAN
const unban = {
  name: 'unban',
  description: 'Unban a user by ID',
  category: 'Moderation',
  usage: '<userID> [reason]',
  permissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  async execute(message, args) {
    if (!args[0] || isNaN(args[0])) return message.reply({ embeds: [embeds.error('Invalid Usage', 'Provide a valid user ID to unban.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    try {
      const user = await message.client.users.fetch(args[0]);
      await message.guild.members.unban(user, reason);
      logMod(message.guild, 'unban', user, message.author, reason);
      message.reply({ embeds: [embeds.success('User Unbanned', `**User:** ${user.tag}\n**Reason:** ${reason}`)] });
    } catch {
      message.reply({ embeds: [embeds.error('Failed', 'User not found or not banned.')] });
    }
  }
};

// SOFTBAN (ban + immediate unban to clear messages)
const softban = {
  name: 'softban',
  description: 'Softban a user (ban + unban to delete messages)',
  category: 'Moderation',
  usage: '<@user> [reason]',
  permissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member || !member.bannable) return message.reply({ embeds: [embeds.error('Invalid', 'Mention a bannable member.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    member.user.send({ embeds: [embeds.mod(`You were softbanned from ${message.guild.name}`, `**Reason:** ${reason}\n*You may rejoin with an invite.*`)] }).catch(() => {});
    await member.ban({ deleteMessageDays: 7, reason });
    await message.guild.members.unban(member.id, 'Softban unban');
    message.reply({ embeds: [embeds.mod('Member Softbanned', `**User:** ${member.user.tag}\n**Reason:** ${reason}`)] });
  }
};

module.exports = [kick, unban, softban];

// Export each individually for the loader
module.exports.kick = kick;
module.exports.unban = unban;
module.exports.softban = softban;
