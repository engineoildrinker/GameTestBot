# 🎮 GameTestBot

A powerful, all-in-one Discord bot — better than Dyno. Built with discord.js v14.

**Prefix:** `-`

---

## ✨ Features

| Category | Commands |
|---|---|
| 🌐 General | `help`, `ping`, `serverinfo`, `userinfo`, `avatar` |
| 🔨 Moderation | `ban`, `kick`, `unban`, `softban`, `mute`, `warn`, `warnings`, `clearwarns`, `purge`, `lock`, `unlock`, `slowmode` |
| 🎫 Tickets | `ticket setup/panel/setrole/setcategory` — full button ticket system |
| ⚙️ Config | `config welcome/autorole/modlog/prefix/warnthreshold` |
| 🤖 Automod | `automod antispam/antilinks/anticaps on/off` |
| 🛠️ Utility | `role`, `nickname`, `announce`, `poll` |
| 🎲 Fun | `8ball`, `coinflip`, `dice`, `choose` |

---

## 🚀 Setup

### 1. Create a Discord Bot

1. Go to [discord.com/developers](https://discord.com/developers/applications)
2. Click **New Application** → name it `GameTestBot`
3. Go to **Bot** tab → click **Add Bot**
4. Under **Privileged Gateway Intents**, enable:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
5. Copy your **Bot Token** (keep it secret!)
6. Go to **OAuth2 → URL Generator**:
   - Scopes: `bot`
   - Permissions: `Administrator` (or set granularly)
7. Open the generated URL to invite the bot

---

## 🌐 Hosting 24/7 for FREE on Railway

[Railway](https://railway.app) gives you **$5 free credit/month** — enough for a small bot.

### Steps:

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a repo on github.com, then:
   git remote add origin https://github.com/YOURUSERNAME/GameTestBot.git
   git push -u origin main
   ```

2. **Deploy on Railway:**
   - Go to [railway.app](https://railway.app) → Login with GitHub
   - Click **New Project** → **Deploy from GitHub repo**
   - Select your `GameTestBot` repo

3. **Add Environment Variable:**
   - In Railway project → **Variables** tab
   - Add: `DISCORD_TOKEN` = your bot token
   - Add: `PREFIX` = `-`

4. **Set Start Command:**
   - Railway auto-detects `package.json` and runs `npm start`
   - If not, go to **Settings** → Start Command → `node bot.js`

5. Done! Your bot runs 24/7 🎉

### Alternative: Render.com (also free)
- Go to [render.com](https://render.com)
- New → Web Service → Connect GitHub repo
- Environment: `Node`
- Build Command: `npm install`
- Start Command: `node bot.js`
- Add `DISCORD_TOKEN` env var
- **Important:** Add a free uptime service like [UptimeRobot](https://uptimerobot.com) to ping your Render URL every 5 mins to prevent sleep

---

## ⚙️ Bot Configuration Commands

After inviting the bot, run these as a server admin:

```
-config welcome #welcome-channel        → Set welcome channel
-config autorole @Member               → Auto-assign role to new members
-config modlog #mod-logs               → Log all mod actions
-config warnthreshold 3 kick           → Auto-kick at 3 warnings
-config warnthreshold 5 ban            → Auto-ban at 5 warnings

-automod antispam on                   → Enable anti-spam
-automod antilinks on                  → Block links (non-staff)
-automod anticaps on                   → Block excessive caps

-ticket setrole @Support               → Set support team role
-ticket setcategory <categoryID>       → Set ticket category
-ticket panel #open-ticket             → Post the ticket panel
```

---

## 📁 File Structure

```
GameTestBot/
├── bot.js                    ← Main entry point
├── package.json
├── .env.example              ← Copy to .env for local dev
├── utils/
│   ├── db.js                 ← JSON-based persistent storage
│   └── embeds.js             ← Embed helpers
├── events/
│   ├── ready.js
│   ├── messageCreate.js      ← Command router + automod
│   ├── guildMemberAdd.js     ← Welcome + autorole
│   └── interactionCreate.js  ← Button handler (tickets)
├── commands/
│   ├── general/              ← help, ping, serverinfo, userinfo, avatar
│   ├── moderation/           ← ban, kick, mute, warn, purge, lock...
│   ├── tickets/              ← ticket system
│   ├── automod/              ← automod config
│   ├── config/               ← server config
│   ├── utility/              ← role, nickname, announce, poll
│   └── fun/                  ← 8ball, coinflip, dice, choose
└── data/                     ← Auto-created, stores server configs & warns
```

---

## 🔧 Local Development

```bash
# Install dependencies
npm install

# Copy and fill in env
cp .env.example .env
# Edit .env and paste your DISCORD_TOKEN

# Run the bot
npm start

# Hot-reload during dev
npm run dev
```

---

## 📝 Notes

- All server data is stored in `data/` as JSON files — no database needed
- The bot uses Discord.js v14 with modern slash-ready architecture
- Ticket buttons use Discord's interaction system (no polling)
- Automod runs silently without bot commands being triggered
