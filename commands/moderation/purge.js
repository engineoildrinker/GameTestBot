const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');

module.exports = {
  name: 'purge',
  aliases: ['clear', 'prune'],
  description: 'Bulk delete messages',
  category: 'Moderation',
  usage: '<amount> [@user]',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 5,
  async execute(message, args) {
    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100)
      return message.reply({ embeds: [embeds.error('Invalid Amount', 'Provide a number between 1 and 100.')] });

    const filterUser = message.mentions.members.first();
    let messages = await message.channel.messages.fetch({ limit: 100 });

    // Filter to last 14 days (Discord limitation)
    const twoWeeks = Date.now() - 14 * 24 * 60 * 60 * 1000;
    messages = messages.filter(m => m.createdTimestamp > twoWeeks);

    if (filterUser) messages = messages.filter(m => m.author.id === filterUser.id);
    messages = [...messages.values()].slice(0, amount);

    if (!messages.length) return message.reply({ embeds: [embeds.warn('Nothing to Delete', 'No messages found (messages must be under 14 days old).')] });

    const deleted = await message.channel.bulkDelete(messages, true).catch(() => null);
    const count = deleted?.size || messages.length;

    const reply = await message.channel.send({ embeds: [embeds.success('Messages Purged', `Deleted **${count}** message(s)${filterUser ? ` from ${filterUser.user.tag}` : ''}.`)] });
    setTimeout(() => reply.delete().catch(() => {}), 4000);
  }
};
