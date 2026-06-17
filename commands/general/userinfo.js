const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'userinfo',
  aliases: ['ui', 'whois'],
  description: 'View user information',
  category: 'General',
  usage: '[@user]',
  cooldown: 5,
  async execute(message, args) {
    const member = message.mentions.members.first() || message.member;
    const user = member.user;
    const roles = member.roles.cache.filter(r => r.id !== message.guild.id).sort((a, b) => b.position - a.position).map(r => `${r}`).slice(0, 10).join(' ') || 'None';

    const embed = new EmbedBuilder()
      .setColor(member.displayHexColor || 0x5865F2)
      .setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '🆔 User ID', value: user.id, inline: true },
        { name: '🤖 Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '📥 Joined Server', value: member.joinedAt ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:D>` : 'Unknown', inline: true },
        { name: '🎨 Display Color', value: member.displayHexColor || 'Default', inline: true },
        { name: '👑 Top Role', value: `${member.roles.highest}`, inline: true },
        { name: `🎭 Roles [${member.roles.cache.size - 1}]`, value: roles },
      )
      .setFooter({ text: `GameTestBot • Requested by ${message.author.tag}` })
      .setTimestamp();
    message.reply({ embeds: [embed] });
  }
};
