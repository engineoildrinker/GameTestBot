const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const db = require('./utils/db');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessageReactions,
  ]
});

client.commands = new Collection();
client.prefix = process.env.PREFIX || '-';

function loadCommand(cmd) {
  if (!cmd || !cmd.name || cmd.name.startsWith('__')) return;
  client.commands.set(cmd.name, cmd);
  if (cmd.aliases) cmd.aliases.forEach(a => client.commands.set(a, cmd));
}

// Load commands — handles default export AND named exports
const commandFolders = fs.readdirSync('./commands');
for (const folder of commandFolders) {
  const commandFiles = fs.readdirSync(`./commands/${folder}`).filter(f => f.endsWith('.js'));
  for (const file of commandFiles) {
    const mod = require(`./commands/${folder}/${file}`);
    // Default export
    if (mod.name) loadCommand(mod);
    // Named exports (e.g. module.exports.kick = ...)
    for (const key of Object.keys(mod)) {
      if (typeof mod[key] === 'object' && mod[key]?.name && mod[key] !== mod) {
        loadCommand(mod[key]);
      }
    }
  }
}

// Load events
const eventFiles = fs.readdirSync('./events').filter(f => f.endsWith('.js'));
for (const file of eventFiles) {
  const event = require(`./events/${file}`);
  if (event.once) client.once(event.name, (...args) => event.execute(...args, client));
  else client.on(event.name, (...args) => event.execute(...args, client));
}

console.log(`Loaded ${client.commands.size} commands`);

client.login(process.env.DISCORD_TOKEN);
