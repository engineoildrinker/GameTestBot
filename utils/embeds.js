const { EmbedBuilder } = require('discord.js');

const COLORS = {
  success: 0x57F287,
  error: 0xED4245,
  warn: 0xFEE75C,
  info: 0x5865F2,
  mod: 0xEB459E,
  ticket: 0x00b0f4,
};

function success(title, desc) {
  return new EmbedBuilder().setColor(COLORS.success).setTitle(`✅ ${title}`).setDescription(desc).setTimestamp();
}
function error(title, desc) {
  return new EmbedBuilder().setColor(COLORS.error).setTitle(`❌ ${title}`).setDescription(desc).setTimestamp();
}
function warn(title, desc) {
  return new EmbedBuilder().setColor(COLORS.warn).setTitle(`⚠️ ${title}`).setDescription(desc).setTimestamp();
}
function info(title, desc) {
  return new EmbedBuilder().setColor(COLORS.info).setTitle(`ℹ️ ${title}`).setDescription(desc).setTimestamp();
}
function mod(title, desc) {
  return new EmbedBuilder().setColor(COLORS.mod).setTitle(`🔨 ${title}`).setDescription(desc).setTimestamp();
}
function ticket(title, desc) {
  return new EmbedBuilder().setColor(COLORS.ticket).setTitle(`🎫 ${title}`).setDescription(desc).setTimestamp();
}

module.exports = { success, error, warn, info, mod, ticket, COLORS };
