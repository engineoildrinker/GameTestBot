const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');

const lock = {
  name: 'lock',
  description: 'Lock a channel',
  category: 'Moderation',
  usage: '[#channel] [reason]',
  permissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  async execute(message, args) {
    const channel = message.mentions.channels.first() || message.channel;
    const reason = (message.mentions.channels.first() ? args.slice(1) : args).join(' ') || 'No reason provided';
    await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
    channel.send({ embeds: [embeds.warn('Channel Locked 🔒', `This channel has been locked by ${message.author}.\n**Reason:** ${reason}`)] });
    if (channel.id !== message.channel.id)
      message.reply({ embeds: [embeds.success('Locked', `${channel} has been locked.`)] });
  }
};

const unlock = {
  name: 'unlock',
  description: 'Unlock a channel',
  category: 'Moderation',
  usage: '[#channel]',
  permissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  async execute(message, args) {
    const channel = message.mentions.channels.first() || message.channel;
    await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
    channel.send({ embeds: [embeds.success('Channel Unlocked 🔓', `This channel has been unlocked by ${message.author}.`)] });
    if (channel.id !== message.channel.id)
      message.reply({ embeds: [embeds.success('Unlocked', `${channel} has been unlocked.`)] });
  }
};

const slowmode = {
  name: 'slowmode',
  aliases: ['slow'],
  description: 'Set slowmode on a channel',
  category: 'Moderation',
  usage: '<seconds> [#channel]',
  permissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  async execute(message, args) {
    const seconds = parseInt(args[0]);
    if (isNaN(seconds) || seconds < 0 || seconds > 21600)
      return message.reply({ embeds: [embeds.error('Invalid', 'Slowmode must be between 0 and 21600 seconds.')] });
    const channel = message.mentions.channels.first() || message.channel;
    await channel.setRateLimitPerUser(seconds);
    message.reply({ embeds: [embeds.success('Slowmode Set', seconds === 0 ? `Slowmode disabled in ${channel}.` : `Slowmode set to **${seconds}s** in ${channel}.`)] });
  }
};

module.exports = lock;
module.exports.unlock = unlock;
module.exports.slowmode = slowmode;
