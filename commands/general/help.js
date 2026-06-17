const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'help',
  description: 'Shows all commands',
  usage: '[command]',
  cooldown: 3,
  async execute(message, args, client) {
    if (args[0]) {
      const cmd = client.commands.get(args[0].toLowerCase());
      if (!cmd) return message.reply({ embeds: [new EmbedBuilder().setColor(0xED4245).setDescription('❌ Command not found.')] });
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`Command: \`-${cmd.name}\``)
        .addFields(
          { name: 'Description', value: cmd.description || 'No description', inline: true },
          { name: 'Usage', value: `\`-${cmd.name} ${cmd.usage || ''}\``, inline: true },
          { name: 'Aliases', value: cmd.aliases?.map(a => `\`${a}\``).join(', ') || 'None', inline: true },
          { name: 'Cooldown', value: cmd.cooldown ? `${cmd.cooldown}s` : 'None', inline: true },
        )
        .setFooter({ text: 'GameTestBot • Better than Dyno' });
      return message.reply({ embeds: [embed] });
    }

    const categories = {};
    client.commands.forEach(cmd => {
      if (cmd.aliases?.some(a => client.commands.get(a) === cmd && a !== cmd.name)) return; // skip alias dupes
      const cat = cmd.category || 'General';
      if (!categories[cat]) categories[cat] = [];
      if (!categories[cat].includes(cmd)) categories[cat].push(cmd);
    });

    const icons = { General: '🌐', Moderation: '🔨', Tickets: '🎫', Config: '⚙️', Fun: '🎲', Utility: '🛠️', Automod: '🤖' };

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🎮 GameTestBot — Command List')
      .setDescription('Prefix: `-` | Use `-help <command>` for details')
      .setThumbnail(client.user.displayAvatarURL())
      .setFooter({ text: `GameTestBot • ${client.commands.size} commands loaded` })
      .setTimestamp();

    for (const [cat, cmds] of Object.entries(categories)) {
      const unique = [...new Set(cmds)];
      embed.addFields({ name: `${icons[cat] || '📁'} ${cat}`, value: unique.map(c => `\`-${c.name}\``).join(' ') });
    }

    message.reply({ embeds: [embed] });
  }
};
