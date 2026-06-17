const { EmbedBuilder } = require('discord.js');
const embeds = require('../../utils/embeds');

const eightball = {
  name: '8ball',
  description: 'Ask the magic 8ball',
  category: 'Fun',
  usage: '<question>',
  cooldown: 3,
  async execute(message, args) {
    if (!args.length) return message.reply({ embeds: [embeds.error('No Question', 'Ask a question!')] });
    const responses = [
      '🟢 It is certain.', '🟢 Without a doubt.', '🟢 Yes, definitely.',
      '🟢 You may rely on it.', '🟢 Most likely.', '🟡 Reply hazy, try again.',
      '🟡 Ask again later.', '🟡 Cannot predict now.', '🔴 Don\'t count on it.',
      '🔴 My reply is no.', '🔴 Outlook not so good.', '🔴 Very doubtful.',
    ];
    const response = responses[Math.floor(Math.random() * responses.length)];
    message.reply({ embeds: [new EmbedBuilder().setColor(0x5865F2)
      .setTitle('🎱 Magic 8-Ball')
      .addFields({ name: '❓ Question', value: args.join(' ') }, { name: '💬 Answer', value: response })
      .setTimestamp()] });
  }
};

const coinflip = {
  name: 'coinflip',
  aliases: ['flip', 'coin'],
  description: 'Flip a coin',
  category: 'Fun',
  cooldown: 2,
  async execute(message) {
    const result = Math.random() < 0.5 ? '🪙 Heads!' : '🪙 Tails!';
    message.reply({ embeds: [new EmbedBuilder().setColor(0xFEE75C).setTitle('Coin Flip').setDescription(result).setTimestamp()] });
  }
};

const dice = {
  name: 'dice',
  aliases: ['roll', 'd'],
  description: 'Roll dice (e.g. -dice 2d6)',
  category: 'Fun',
  usage: '[NdN]',
  cooldown: 2,
  async execute(message, args) {
    let sides = 6, count = 1;
    if (args[0]) {
      const match = args[0].match(/^(\d+)?d(\d+)$/i);
      if (!match) return message.reply({ embeds: [embeds.error('Invalid Format', 'Use format like `2d6`, `d20`, `3d8`')] });
      count = Math.min(20, parseInt(match[1] || 1));
      sides = Math.min(1000, parseInt(match[2]));
    }
    const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
    const total = rolls.reduce((a, b) => a + b, 0);
    message.reply({ embeds: [new EmbedBuilder().setColor(0xEB459E)
      .setTitle(`🎲 Dice Roll (${count}d${sides})`)
      .addFields(
        { name: 'Rolls', value: rolls.join(', '), inline: true },
        { name: 'Total', value: `**${total}**`, inline: true },
      ).setTimestamp()] });
  }
};

const choose = {
  name: 'choose',
  aliases: ['pick'],
  description: 'Choose between options',
  category: 'Fun',
  usage: '<option1 | option2 | ...>',
  cooldown: 2,
  async execute(message, args) {
    const options = args.join(' ').split('|').map(s => s.trim()).filter(Boolean);
    if (options.length < 2) return message.reply({ embeds: [embeds.error('Need Options', 'Separate options with `|`. E.g. `-choose Pizza | Burger | Tacos`')] });
    const pick = options[Math.floor(Math.random() * options.length)];
    message.reply({ embeds: [new EmbedBuilder().setColor(0x57F287)
      .setTitle('🤔 Decision Made!')
      .setDescription(`I choose: **${pick}**`)
      .setFooter({ text: `From ${options.length} options` })
      .setTimestamp()] });
  }
};

module.exports = eightball;
module.exports.coinflip = coinflip;
module.exports.dice = dice;
module.exports.choose = choose;
