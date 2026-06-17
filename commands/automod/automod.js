const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');
const db = require('../../utils/db');

module.exports = {
  name: 'automod',
  description: 'Configure automod settings',
  category: 'Automod',
  usage: '<antispam|antilinks|anticaps|status> <on|off>',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3,
  async execute(message, args) {
    const settings = db.getGuildKey(message.guild.id, 'automod') || {};
    const sub = args[0]?.toLowerCase();
    const toggle = args[1]?.toLowerCase();

    const validModules = ['antispam', 'antilinks', 'anticaps'];

    if (!sub || sub === 'status') {
      return message.reply({ embeds: [embeds.info('Automod Status',
        validModules.map(m => `**${m}:** ${settings[m] ? '✅ ON' : '❌ OFF'}`).join('\n') +
        '\n\nUse `-automod <module> on/off` to toggle.'
      )] });
    }

    if (!validModules.includes(sub)) {
      return message.reply({ embeds: [embeds.error('Invalid Module', `Valid modules: \`${validModules.join('`, `')}\``)] });
    }

    if (!toggle || !['on', 'off'].includes(toggle)) {
      return message.reply({ embeds: [embeds.error('Invalid Toggle', 'Use `on` or `off`.')] });
    }

    settings[sub] = toggle === 'on';
    db.setGuild(message.guild.id, 'automod', settings);
    message.reply({ embeds: [embeds.success('Automod Updated', `**${sub}** is now **${toggle.toUpperCase()}**.`)] });
  }
};
