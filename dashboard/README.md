# Seki Dashboard

A small real dashboard for Seki: Discord OAuth2 login, server picker, server settings, premium status,
user settings and an activity log. It reads and writes the same PostgreSQL database as the bot.

```
dashboard/
  server.js          Express + Discord OAuth2 + session + API
  public/
    index.html       dashboard UI
    app.js           frontend logic
    style.css        styles
    icon.svg/png     branding
```

## 1. Discord OAuth2

Discord Developer Portal → your application → **OAuth2**:

- Add redirect: `https://dash.sekibot.my.id/auth/callback`
- Copy **Client Secret** (not the bot token)

The bot needs the same `CLIENT_ID` in `.env`.

## 2. Environment

In the project root `.env`:

```env
CLIENT_ID=1515174338200866846
DISCORD_CLIENT_SECRET=ISI_CLIENT_SECRET
SESSION_SECRET=ISI_RANDOM_PANJANG
DASHBOARD_URL=https://dash.sekibot.my.id
DASHBOARD_HOST=127.0.0.1
DASHBOARD_PORT=3002
DATABASE_URL=postgres://seki:PASSWORD@127.0.0.1:5432/seki
DATABASE_SSL=
```

Generate `SESSION_SECRET`:

```bash
openssl rand -hex 32
```

For local testing, set `DASHBOARD_URL=http://localhost:3002` and add that redirect URI in Discord too.

## 3. Install and run

```bash
cd /opt/seki/dashboard
npm install
npm start
```

Open `DASHBOARD_URL`. Login with Discord, pick a server where you have **Manage Server**.

## 4. Caddy

Add a subdomain and point it at the dashboard:

```caddy
dash.sekibot.my.id {
    reverse_proxy 127.0.0.1:3002
}
```

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

DNS: `A dash.sekibot.my.id → IP_VPS`.

## 5. PM2

```bash
cd /opt/seki
pm2 start dashboard/server.js --name seki-dashboard
pm2 save
pm2 logs seki-dashboard --lines 50
```

Update:

```bash
cd /opt/seki
git pull
cd dashboard && npm install
pm2 restart seki-dashboard --update-env
```

## What it can do

- Login with Discord OAuth2 (`identify`, `guilds`)
- Only shows servers where the user has **Manage Server**
- Reads/writes `guild_prefix` and `guild_config`
- Reads premium status from `premium_guilds` and `premium_passes`
- Reads/writes user language and `user_settings`
- Writes an audit row to `dashboard_audit` on each server settings save
- Session data is stored in PostgreSQL (`dashboard_sessions`)

## Notes

- Prefix changes apply after the bot's 30-second prefix cache expires, or after a bot restart.
- Premium is still activated manually with `,premium add ...`; the dashboard only displays status.
- The dashboard does not have an owner/admin panel yet.
- Keep `DISCORD_CLIENT_SECRET`, `SESSION_SECRET` and the database password out of Git and screenshots.
- The app only trusts servers returned from the logged-in user's Discord guild list; every API call re-checks that list.
