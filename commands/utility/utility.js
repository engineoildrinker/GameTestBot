const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const embeds = require('../../utils/embeds');

const role = {
  name: 'role',
  description: 'Add or remove a role from a user',
  category: 'Utility',
  usage: '<add|remove> <@user> <@role>',
  permissions: [PermissionFlagsBits.ManageRoles],
  cooldown: 3,
  async execute(message, args) {
    const action = args[0]?.toLowerCase();
    if (!['add', 'remove'].includes(action))
      return message.reply({ embeds: [embeds.error('Invalid', 'Use `add` or `remove`. E.g. `-role add @user @role`')] });
    const member = message.mentions.members.first();
    const targetRole = message.mentions.roles.first();
    if (!member || !targetRole) return message.reply({ embeds: [embeds.error('Missing Args', 'Mention a user and role.')] });
    if (targetRole.managed) return message.reply({ embeds: [embeds.error('Bot Role', 'Cannot manage bot-managed roles.')] });
    if (targetRole.position >= message.member.roles.highest.position)
      return message.reply({ embeds: [embeds.error('Hierarchy', 'You cannot manage a role higher than yours.')] });

    if (action === 'add') {
      await member.roles.add(targetRole);
      message.reply({ embeds: [embeds.success('Role Added', `${targetRole} added to ${member}.`)] });
    } else {
      await member.roles.remove(targetRole);
      message.reply({ embeds: [embeds.success('Role Removed', `${targetRole} removed from ${member}.`)] });
    }
  }
};

const nickname = {
  name: 'nickname',
  aliases: ['nick'],
  description: 'Change a member\'s nickname',
  category: 'Utility',
  usage: '<@user> [new nickname]',
  permissions: [PermissionFlagsBits.ManageNicknames],
  cooldown: 3,
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [embeds.error('No User', 'Mention a user.')] });
    const newNick = args.slice(1).join(' ') || null;
    await member.setNickname(newNick);
    message.reply({ embeds: [embeds.success('Nickname Updated', newNick ? `${member.user.tag}'s nickname set to **${newNick}**.` : `${member.user.tag}'s nickname reset.`)] });
  }
};

const announce = {
  name: 'announce',
  aliases: ['announcement'],
  description: 'Send an announcement embed',
  category: 'Utility',
  usage: '<#channel> <message>',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 10,
  async execute(message, args) {
    const channel = message.mentions.channels.first();
    if (!channel) return message.reply({ embeds: [embeds.error('No Channel', 'Mention a channel to announce in.')] });
    const content = args.slice(1).join(' ');
    if (!content) return message.reply({ embeds: [embeds.error('No Content', 'Provide announcement text.')] });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📢 Announcement')
      .setDescription(content)
      .setFooter({ text: `Announced by ${message.author.tag}` })
      .setTimestamp();

    await channel.send({ embeds: [embed] });
    message.reply({ embeds: [embeds.success('Announced', `Announcement sent to ${channel}.`)] });
  }
};

const poll = {
  name: 'poll',
  description: 'Create a yes/no or custom poll',
  category: 'Utility',
  usage: '<question> [option1 | option2 | ...]',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 10,
  async execute(message, args) {
    if (!args.length) return message.reply({ embeds: [embeds.error('No Question', 'Provide a poll question.')] });
    const full = args.join(' ');
    const parts = full.split('|').map(s => s.trim());
    const question = parts[0];
    const options = parts.slice(1);

    const numberEmojis = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];

    let embed;
    if (options.length < 2) {
      embed = new EmbedBuilder().setColor(0x5865F2).setTitle('📊 Poll').setDescription(question)
        .setFooter({ text: `Poll by ${message.author.tag}` }).setTimestamp();
      const msg = await message.channel.send({ embeds: [embed] });
      await msg.react('👍');
      await msg.react('👎');
    } else {
      const desc = options.slice(0, 10).map((o, i) => `${numberEmojis[i]} ${o}`).join('\n');
      embed = new EmbedBuilder().setColor(0x5865F2).setTitle('📊 Poll').setDescription(`**${question}**\n\n${desc}`)
        .setFooter({ text: `Poll by ${message.author.tag}` }).setTimestamp();
      const msg = await message.channel.send({ embeds: [embed] });
      for (let i = 0; i < Math.min(options.length, 10); i++) await msg.react(numberEmojis[i]);
    }
    message.delete().catch(() => {});
  }
};

module.exports = role;
module.exports.nickname = nickname;
module.exports.announce = announce;
module.exports.poll = poll;
