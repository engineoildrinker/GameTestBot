const { ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../utils/db');
const embeds = require('../utils/embeds');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isButton()) return;

    const { customId, guild, member } = interaction;

    // Open ticket
    if (customId === 'ticket_open') {
      const settings = db.getGuildKey(guild.id, 'tickets') || {};
      const categoryId = settings.categoryId;
      const supportRole = settings.supportRoleId;

      const existing = guild.channels.cache.find(c => c.name === `ticket-${member.user.username.toLowerCase()}`);
      if (existing) {
        return interaction.reply({ embeds: [embeds.warn('Already Open', `You already have a ticket: ${existing}`)], ephemeral: true });
      }

      const overwrites = [
        { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: member.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
      ];
      if (supportRole) overwrites.push({ id: supportRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });

      const channel = await guild.channels.create({
        name: `ticket-${member.user.username}`,
        type: ChannelType.GuildText,
        parent: categoryId || null,
        permissionOverwrites: overwrites,
      });

      // Track ticket
      const tickets = db.getGuildKey(guild.id, 'openTickets') || {};
      tickets[channel.id] = { userId: member.id, createdAt: Date.now() };
      db.setGuild(guild.id, 'openTickets', tickets);

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Close Ticket').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('ticket_claim').setLabel('✋ Claim').setStyle(ButtonStyle.Success),
      );

      const ticketEmbed = new EmbedBuilder()
        .setColor(0x00b0f4)
        .setTitle('🎫 Support Ticket')
        .setDescription(`Hello ${member}, welcome to your ticket!\nA staff member will be with you shortly.\n\nDescribe your issue below.`)
        .setTimestamp();

      await channel.send({ content: supportRole ? `<@&${supportRole}>` : '', embeds: [ticketEmbed], components: [closeRow] });
      await interaction.reply({ embeds: [embeds.ticket('Ticket Created', `Your ticket has been opened: ${channel}`)], ephemeral: true });
    }

    // Close ticket
    if (customId === 'ticket_close') {
      const tickets = db.getGuildKey(guild.id, 'openTickets') || {};
      const ticketData = tickets[interaction.channelId];
      if (!ticketData && !member.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return interaction.reply({ embeds: [embeds.error('Not a Ticket', 'This is not a ticket channel.')], ephemeral: true });
      }
      await interaction.reply({ embeds: [embeds.info('Closing Ticket', 'This ticket will be deleted in 5 seconds...')] });
      delete tickets[interaction.channelId];
      db.setGuild(guild.id, 'openTickets', tickets);
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }

    // Claim ticket
    if (customId === 'ticket_claim') {
      if (!member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return interaction.reply({ embeds: [embeds.error('No Permission', 'Only staff can claim tickets.')], ephemeral: true });
      }
      await interaction.reply({ embeds: [embeds.success('Ticket Claimed', `This ticket has been claimed by ${member}.`)] });
    }
  }
};
