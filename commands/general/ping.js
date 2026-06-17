const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'ping',
  description: 'Check bot latency',
  category: 'General',
  cooldown: 5,
  async execute(message, args, client) {
    const sent = await message.reply({ embeds: [new EmbedBuilder().setColor(0xFEE75C).setDescription('🏓 Pinging...')] });
    const latency = sent.createdTimestamp - message.createdTimestamp;
    const ws = client.ws.ping;
    const color = latency < 100 ? 0x57F287 : latency < 200 ? 0xFEE75C : 0xED4245;
    sent.edit({ embeds: [new EmbedBuilder().setColor(color).setTitle('🏓 Pong!')
      .addFields(
        { name: 'Message Latency', value: `\`${latency}ms\``, inline: true },
        { name: 'API Latency', value: `\`${ws}ms\``, inline: true },
      ).setTimestamp()] });
  }
};
