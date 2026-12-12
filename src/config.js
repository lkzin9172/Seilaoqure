const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(DATA_DIR, "guild-settings.json");

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CONFIG_FILE)) fs.writeFileSync(CONFIG_FILE, "{}");
}

function readAll() {
  ensureStorage();
  try { return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8")); }
  catch { return {}; }
}

function getGuildConfig(guildId) {
  const all = readAll();
  return all[guildId] || {
    autoKickBots: false,
    antiNewAccounts: false,
    minAccountAgeDays: 7,
    securityChannelId: null,
    allowedBots: []
  };
}

function saveGuildConfig(guildId, config) {
  const all = readAll();
  all[guildId] = config;
  ensureStorage();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(all, null, 2));
}

module.exports = { getGuildConfig, saveGuildConfig };
