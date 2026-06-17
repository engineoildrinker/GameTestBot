const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'avatar',
  aliases: ['av', 'pfp'],
  description: 'Get a user\'s avatar',
  category: 'General',
  usage: '[@user]',
  cooldown: 3,
  async execute(message, args) {
    const user = message.mentions.users.first() || message.author;
    const url = user.displayAvatarURL({ dynamic: true, size: 1024 });
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`🖼️ ${user.username}'s Avatar`)
      .setImage(url)
      .addFields({ name: 'Links', value: `[PNG](${user.displayAvatarURL({ format: 'png', size: 1024 })}) | [JPG](${user.displayAvatarURL({ format: 'jpg', size: 1024 })}) | [WEBP](${user.displayAvatarURL({ format: 'webp', size: 1024 })})` })
      .setFooter({ text: `GameTestBot` })
      .setTimestamp();
    message.reply({ embeds: [embed] });
  }
};
