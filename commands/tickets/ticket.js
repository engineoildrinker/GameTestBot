const { PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');

module.exports = {
  name: 'ticket',
  aliases: ['tickets'],
  description: 'Ticket system management',
  category: 'Tickets',
  usage: '<setup|panel|setrole|setcategory>',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  async execute(message, args) {
    const sub = args[0]?.toLowerCase();

    if (!sub || sub === 'help') {
      return message.reply({ embeds: [embeds.ticket('Ticket Commands',
        '`-ticket setup` — Run setup wizard\n`-ticket panel` — Send a ticket panel\n`-ticket setrole @role` — Set support role\n`-ticket setcategory <id>` — Set ticket category'
      )] });
    }

    if (sub === 'setrole') {
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [embeds.error('No Role', 'Mention a support role.')] });
      const settings = db.getGuildKey(message.guild.id, 'tickets') || {};
      settings.supportRoleId = role.id;
      db.setGuild(message.guild.id, 'tickets', settings);
      return message.reply({ embeds: [embeds.success('Support Role Set', `${role} will be pinged on new tickets.`)] });
    }

    if (sub === 'setcategory') {
      const catId = args[1];
      if (!catId) return message.reply({ embeds: [embeds.error('No Category', 'Provide a category channel ID.')] });
      const cat = message.guild.channels.cache.get(catId);
      if (!cat) return message.reply({ embeds: [embeds.error('Not Found', 'Category not found.')] });
      const settings = db.getGuildKey(message.guild.id, 'tickets') || {};
      settings.categoryId = catId;
      db.setGuild(message.guild.id, 'tickets', settings);
      return message.reply({ embeds: [embeds.success('Category Set', `Tickets will open under **${cat.name}**.`)] });
    }

    if (sub === 'panel') {
      const channel = message.mentions.channels.first() || message.channel;
      const panelEmbed = new EmbedBuilder()
        .setColor(0x00b0f4)
        .setTitle('🎫 Support Tickets')
        .setDescription('Need help? Click the button below to open a support ticket.\nA staff member will assist you as soon as possible.')
        .setFooter({ text: message.guild.name })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel('📩 Open a Ticket')
          .setStyle(ButtonStyle.Primary)
      );

      await channel.send({ embeds: [panelEmbed], components: [row] });
      if (channel.id !== message.channel.id)
        message.reply({ embeds: [embeds.success('Panel Sent', `Ticket panel sent to ${channel}.`)] });
      return;
    }

    if (sub === 'setup') {
      message.reply({ embeds: [embeds.info('Ticket Setup',
        'Run these commands to configure tickets:\n\n1. `-ticket setrole @SupportRole` — Set who gets pinged\n2. `-ticket setcategory <categoryID>` — Where tickets open\n3. `-ticket panel [#channel]` — Post the ticket panel\n\nUsers click the button to open a ticket!'
      )] });
    }
  }
};
