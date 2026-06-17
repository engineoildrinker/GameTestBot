const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function getFile(name) {
  const fp = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(fp)) fs.writeFileSync(fp, '{}');
  return fp;
}

function read(name) {
  try { return JSON.parse(fs.readFileSync(getFile(name), 'utf8')); }
  catch { return {}; }
}

function write(name, data) {
  fs.writeFileSync(getFile(name), JSON.stringify(data, null, 2));
}

function get(name, key) {
  const db = read(name);
  return db[key];
}

function set(name, key, value) {
  const db = read(name);
  db[key] = value;
  write(name, db);
}

function del(name, key) {
  const db = read(name);
  delete db[key];
  write(name, db);
}

function getGuild(guildId) {
  return read(`guild_${guildId}`);
}

function setGuild(guildId, key, value) {
  set(`guild_${guildId}`, key, value);
}

function getGuildKey(guildId, key) {
  return get(`guild_${guildId}`, key);
}

module.exports = { read, write, get, set, del, getGuild, setGuild, getGuildKey };
