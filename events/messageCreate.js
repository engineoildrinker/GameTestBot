const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../utils/embeds');
const db = require('../utils/db');

// Simple in-memory cooldown map
const cooldowns = new Map();

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    // Automod: spam/link detection
    await handleAutomod(message, client);

    if (!message.content.startsWith(client.prefix) || message.author.bot) return;

    const args = message.content.slice(client.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName);
    if (!command) return;

    // Permission check
    if (command.permissions) {
      const missing = command.permissions.filter(p => !message.member.permissions.has(p));
      if (missing.length) {
        return message.reply({ embeds: [embeds.error('Missing Permissions', `You need: \`${missing.join(', ')}\``)] });
      }
    }

    // Cooldown check
    if (command.cooldown) {
      const key = `${command.name}:${message.author.id}`;
      const now = Date.now();
      const expiry = cooldowns.get(key);
      if (expiry && now < expiry) {
        const left = ((expiry - now) / 1000).toFixed(1);
        return message.reply({ embeds: [embeds.warn('Cooldown', `Wait **${left}s** before using \`${command.name}\` again.`)] });
      }
      cooldowns.set(key, now + command.cooldown * 1000);
      setTimeout(() => cooldowns.delete(key), command.cooldown * 1000);
    }

    try {
      await command.execute(message, args, client);
    } catch (err) {
      console.error(err);
      message.reply({ embeds: [embeds.error('Error', 'Something went wrong running that command.')] });
    }
  }
};

async function handleAutomod(message, client) {
  if (!message.guild || message.author.bot) return;
  if (message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) return;

  const settings = db.getGuildKey(message.guild.id, 'automod') || {};

  // Anti-spam
  if (settings.antispam) {
    const key = `spam:${message.guild.id}:${message.author.id}`;
    const now = Date.now();
    const msgs = (client._spamMap = client._spamMap || new Map());
    const userMsgs = msgs.get(key) || [];
    const recent = userMsgs.filter(t => now - t < 5000);
    recent.push(now);
    msgs.set(key, recent);
    if (recent.length >= 5) {
      await message.delete().catch(() => {});
      await message.channel.send({ embeds: [embeds.warn('Anti-Spam', `${message.author}, slow down!`)] }).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
      return;
    }
  }

  // Anti-links
  if (settings.antilinks) {
    const urlRegex = /https?:\/\/[^\s]+/gi;
    if (urlRegex.test(message.content)) {
      const whitelist = settings.linkWhitelist || [];
      const allowed = whitelist.some(w => message.content.includes(w));
      if (!allowed) {
        await message.delete().catch(() => {});
        await message.channel.send({ embeds: [embeds.warn('Anti-Link', `${message.author}, links are not allowed here!`)] }).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
      }
    }
  }

  // Anti-caps
  if (settings.anticaps && message.content.length > 10) {
    const upper = message.content.replace(/[^a-zA-Z]/g, '');
    if (upper.length > 5 && (upper.split('').filter(c => c === c.toUpperCase()).length / upper.length) > 0.75) {
      await message.delete().catch(() => {});
      await message.channel.send({ embeds: [embeds.warn('Anti-Caps', `${message.author}, please don't use excessive caps!`)] }).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
  }
}
