const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'serverinfo',
  aliases: ['si', 'server'],
  description: 'View server information',
  category: 'General',
  cooldown: 5,
  async execute(message) {
    const g = message.guild;
    await g.fetch();
    const owner = await g.fetchOwner();
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`📊 ${g.name}`)
      .setThumbnail(g.iconURL({ dynamic: true }))
      .addFields(
        { name: '👑 Owner', value: `${owner.user.tag}`, inline: true },
        { name: '🆔 Server ID', value: g.id, inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '👥 Members', value: `${g.memberCount}`, inline: true },
        { name: '💬 Channels', value: `${g.channels.cache.size}`, inline: true },
        { name: '🎭 Roles', value: `${g.roles.cache.size}`, inline: true },
        { name: '😀 Emojis', value: `${g.emojis.cache.size}`, inline: true },
        { name: '🚀 Boosts', value: `${g.premiumSubscriptionCount || 0} (Tier ${g.premiumTier})`, inline: true },
        { name: '🔐 Verification', value: g.verificationLevel.toString(), inline: true },
      )
      .setImage(g.bannerURL({ size: 1024 }) || null)
      .setFooter({ text: `GameTestBot • ${g.name}` })
      .setTimestamp();
    message.reply({ embeds: [embed] });
  }
};
