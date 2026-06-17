const { EmbedBuilder } = require('discord.js');
const db = require('../utils/db');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const guildId = member.guild.id;
    const settings = db.getGuildKey(guildId, 'welcome');

    // Auto-role
    const autorole = db.getGuildKey(guildId, 'autorole');
    if (autorole) {
      const role = member.guild.roles.cache.get(autorole);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // Welcome message
    if (settings?.channelId) {
      const channel = member.guild.channels.cache.get(settings.channelId);
      if (!channel) return;
      const msg = (settings.message || 'Welcome {user} to **{server}**! You are member #{count}.')
        .replace('{user}', `<@${member.id}>`)
        .replace('{server}', member.guild.name)
        .replace('{count}', member.guild.memberCount)
        .replace('{username}', member.user.username);

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('👋 Welcome!')
        .setDescription(msg)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: member.guild.name })
        .setTimestamp();
      channel.send({ embeds: [embed] }).catch(() => {});
    }
  }
};
