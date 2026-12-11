const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const helmet = require('helmet');
const { Pool } = require('pg');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const PORT = Number(process.env.DASHBOARD_PORT || 3002);
const HOST = process.env.DASHBOARD_HOST || '127.0.0.1';
const BASE_URL = (process.env.DASHBOARD_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DATABASE_URL = process.env.DATABASE_URL;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('[dashboard] CLIENT_ID dan DISCORD_CLIENT_SECRET wajib diisi di .env');
  process.exit(1);
}
if (!DATABASE_URL) {
  console.error('[dashboard] DATABASE_URL wajib diisi di .env');
  process.exit(1);
}
if (!process.env.SESSION_SECRET) {
  console.warn('[dashboard] SESSION_SECRET kosong; memakai secret acak (session hilang saat restart)');
}

function sslConfig() {
  const flag = String(process.env.DATABASE_SSL || '').trim().toLowerCase();
  if (['false', '0', 'off', 'no', 'disable'].includes(flag)) return false;
  if (['true', '1', 'on', 'yes', 'require'].includes(flag)) return { rejectUnauthorized: false };
  try {
    const host = new URL(DATABASE_URL).hostname;
    if (!host.includes('.')) return false;
    if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false;
  } catch {}
  return { rejectUnauthorized: false };
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: sslConfig(),
  max: Math.max(2, Number(process.env.DB_POOL_MAX) || 5),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const LANGUAGES = ['en', 'hi', 'es', 'fr', 'de', 'pt-BR', 'ru', 'tr', 'id', 'ja', 'ko', 'zh-CN', 'ar'];
const MANAGE_GUILD = 0x20n;
const DISCORD_API = 'https://discord.com/api/v10';
const OAUTH_URL = 'https://discord.com/oauth2/authorize';
const TOKEN_URL = 'https://discord.com/api/oauth2/token';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https://cdn.discordapp.com'],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
}));
app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  store: new PgSession({ pool, tableName: 'dashboard_sessions', createTableIfMissing: true }),
  name: 'seki.dashboard',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: BASE_URL.startsWith('https://'),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

function avatarUrl(user) {
  if (user?.avatar) return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
  const index = Number((BigInt(user?.id || '0') >> 22n) % 6n);
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function iconUrl(guild) {
  return guild?.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null;
}

async function discordFetch(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Discord ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

function canManage(req, guildId) {
  return Array.isArray(req.session.guilds) && req.session.guilds.some((g) => g.id === guildId);
}

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'unauthorized' });
  next();
}

function ensureCsrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  next();
}

function assertCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const token = req.get('x-csrf-token');
  if (!token || token !== req.session.csrf) {
    return res.status(403).json({ error: 'invalid_csrf' });
  }
  next();
}

function isActive(expiresAt) {
  return expiresAt === null || (expiresAt && new Date(expiresAt).getTime() > Date.now());
}

async function loadGuildSettings(guildId) {
  const { rows } = await pool.query(
    `SELECT
       gp.prefix,
       gc."autoreactEnabled", gc."loggingEnabled", gc."welcomeInOn", gc."welcomeOutOn",
       pg."guildId" AS premium_guild_id, pg."expiresAt" AS premium_expires, pg.source AS premium_source, pg."trialUsed",
       pp.id AS branding_id, pp."expiresAt" AS branding_expires
     FROM (SELECT $1::text AS gid) x
     LEFT JOIN guild_prefix gp ON gp."guildId" = x.gid
     LEFT JOIN guild_config gc ON gc."guildId" = x.gid
     LEFT JOIN premium_guilds pg ON pg."guildId" = x.gid
     LEFT JOIN premium_passes pp ON pp."targetId" = x.gid AND pp.kind = 'branding'`,
    [guildId],
  );
  const row = rows[0] || {};
  return {
    prefix: row.prefix || ',',
    autoreactEnabled: row.autoreactEnabled ?? true,
    loggingEnabled: row.loggingEnabled ?? false,
    welcomeInOn: row.welcomeInOn ?? false,
    welcomeOutOn: row.welcomeOutOn ?? false,
    premium: {
      server: {
        active: !!row.premium_guild_id && isActive(row.premium_expires),
        expiresAt: row.premium_expires || null,
        source: row.premium_source || null,
        trialUsed: !!row.trialUsed,
      },
      branding: {
        active: !!row.branding_id && isActive(row.branding_expires),
        expiresAt: row.branding_expires || null,
      },
    },
  };
}

async function loadUserSettings(userId) {
  const [lang, settings] = await Promise.all([
    pool.query('SELECT language, source FROM user_language WHERE "userId" = $1', [userId]),
    pool.query(
      `SELECT "helpSimple", timezone, "afkPings", "allowSnipes", "allowRoleplay", "lastfmReactions"
       FROM user_settings WHERE "userId" = $1`,
      [userId],
    ),
  ]);
  const l = lang.rows[0] || {};
  const s = settings.rows[0] || {};
  return {
    language: l.language || 'en',
    languageSource: l.source || 'auto',
    helpSimple: s.helpSimple ?? false,
    timezone: s.timezone || '',
    afkPings: s.afkPings || 'channel',
    allowSnipes: s.allowSnipes ?? true,
    allowRoleplay: s.allowRoleplay ?? true,
    lastfmReactions: s.lastfmReactions ?? true,
  };
}

async function ensureTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS dashboard_audit (
      id BIGSERIAL PRIMARY KEY,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      details JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await pool.query('CREATE INDEX IF NOT EXISTS dashboard_audit_guild_idx ON dashboard_audit (guild_id, created_at DESC)');
  await pool.query('SELECT 1');
}

app.get('/auth/login', (req, res) => {
  const state = crypto.randomBytes(24).toString('hex');
  req.session.oauthState = state;
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: `${BASE_URL}/auth/callback`,
    scope: 'identify guilds',
    state,
    prompt: 'consent',
  });
  res.redirect(`${OAUTH_URL}?${params}`);
});

app.get('/auth/callback', async (req, res) => {
  const { code, state } = req.query;
  if (!code || !state || state !== req.session.oauthState) {
    return res.status(400).send('OAuth state tidak valid. Coba login lagi.');
  }
  delete req.session.oauthState;
  try {
    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'authorization_code',
      code: String(code),
      redirect_uri: `${BASE_URL}/auth/callback`,
    });
    const token = await discordFetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    });
    const headers = { authorization: `Bearer ${token.access_token}` };
    const [user, guilds] = await Promise.all([
      discordFetch(`${DISCORD_API}/users/@me`, { headers }),
      discordFetch(`${DISCORD_API}/users/@me/guilds`, { headers }),
    ]);
    const manageable = guilds
      .filter((g) => g.owner || (BigInt(g.permissions || '0') & MANAGE_GUILD) === MANAGE_GUILD)
      .map((g) => ({ id: g.id, name: g.name, icon: g.icon, owner: !!g.owner, iconUrl: iconUrl(g) }));

    req.session.regenerate((err) => {
      if (err) return res.status(500).send('Gagal membuat session.');
      req.session.user = {
        id: user.id,
        username: user.username,
        globalName: user.global_name || user.username,
        avatarUrl: avatarUrl(user),
      };
      req.session.guilds = manageable;
      req.session.csrf = crypto.randomBytes(24).toString('hex');
      req.session.save(() => res.redirect('/'));
    });
  } catch (err) {
    console.error('[dashboard] oauth', err.message);
    res.status(500).send('Login Discord gagal. Coba lagi.');
  }
});

app.post('/auth/logout', requireAuth, assertCsrf, (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.use('/api', requireAuth, ensureCsrf, assertCsrf);

app.get('/api/me', (req, res) => {
  res.json({
    user: req.session.user,
    guilds: req.session.guilds || [],
    csrf: req.session.csrf,
  });
});

app.get('/api/guilds/:id/settings', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!/^\d{17,20}$/.test(id) || !canManage(req, id)) return res.status(403).json({ error: 'forbidden' });
    const guild = req.session.guilds.find((g) => g.id === id);
    const [settings, userPremium] = await Promise.all([
      loadGuildSettings(id),
      pool.query(
        `SELECT id, "expiresAt" FROM premium_passes WHERE kind = 'user' AND "targetId" = $1`,
        [req.session.user.id],
      ),
    ]);
    const up = userPremium.rows[0];
    res.json({
      guild,
      settings,
      premium: {
        ...settings.premium,
        user: {
          active: !!up && isActive(up.expiresAt),
          expiresAt: up?.expiresAt || null,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/guilds/:id/settings', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    if (!/^\d{17,20}$/.test(id) || !canManage(req, id)) return res.status(403).json({ error: 'forbidden' });

    const prefixRaw = typeof req.body.prefix === 'string' ? req.body.prefix.trim() : null;
    if (prefixRaw !== null && (!prefixRaw || prefixRaw.length > 5 || /\s/.test(prefixRaw))) {
      return res.status(400).json({ error: 'invalid_prefix' });
    }
    const before = await loadGuildSettings(id);
    const readBool = (key, fallback) => (typeof req.body[key] === 'boolean' ? req.body[key] : fallback);
    const nextSettings = {
      prefix: prefixRaw || before.prefix,
      autoreactEnabled: readBool('autoreactEnabled', before.autoreactEnabled),
      loggingEnabled: readBool('loggingEnabled', before.loggingEnabled),
      welcomeInOn: readBool('welcomeInOn', before.welcomeInOn),
      welcomeOutOn: readBool('welcomeOutOn', before.welcomeOutOn),
    };

    await client.query('BEGIN');
    if (prefixRaw !== null) {
      await client.query(
        `INSERT INTO guild_prefix ("guildId", prefix, "createdAt", "updatedAt")
         VALUES ($1, $2, now(), now())
         ON CONFLICT ("guildId") DO UPDATE SET prefix = EXCLUDED.prefix, "updatedAt" = now()`,
        [id, nextSettings.prefix],
      );
    }
    await client.query(
      `INSERT INTO guild_config ("guildId", "autoreactEnabled", "loggingEnabled", "welcomeInOn", "welcomeOutOn", "aiChannelIds", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, '[]'::json, now(), now())
       ON CONFLICT ("guildId") DO UPDATE SET
         "autoreactEnabled" = EXCLUDED."autoreactEnabled",
         "loggingEnabled" = EXCLUDED."loggingEnabled",
         "welcomeInOn" = EXCLUDED."welcomeInOn",
         "welcomeOutOn" = EXCLUDED."welcomeOutOn",
         "updatedAt" = now()`,
      [id, nextSettings.autoreactEnabled, nextSettings.loggingEnabled, nextSettings.welcomeInOn, nextSettings.welcomeOutOn],
    );
    await client.query(
      `INSERT INTO dashboard_audit (guild_id, user_id, action, details)
       VALUES ($1, $2, 'settings.update', $3::jsonb)`,
      [id, req.session.user.id, JSON.stringify({ before: { ...before, premium: undefined }, after: { ...nextSettings, premium: undefined } })],
    );
    await client.query('COMMIT');

    const settings = await loadGuildSettings(id);
    res.json({ settings });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch {}
    next(err);
  } finally {
    client.release();
  }
});

app.get('/api/guilds/:id/audit', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!/^\d{17,20}$/.test(id) || !canManage(req, id)) return res.status(403).json({ error: 'forbidden' });
    const { rows } = await pool.query(
      `SELECT id, user_id, action, details, created_at
       FROM dashboard_audit WHERE guild_id = $1
       ORDER BY created_at DESC LIMIT 30`,
      [id],
    );
    res.json({ entries: rows });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/settings', async (req, res, next) => {
  try {
    res.json({ settings: await loadUserSettings(req.session.user.id) });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/me/settings', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const current = await loadUserSettings(req.session.user.id);
    const language = typeof req.body.language === 'string' && LANGUAGES.includes(req.body.language)
      ? req.body.language
      : current.language;
    const timezone = typeof req.body.timezone === 'string' ? req.body.timezone.trim().slice(0, 64) : current.timezone;
    const afkPings = ['channel', 'dm', 'none'].includes(req.body.afkPings) ? req.body.afkPings : current.afkPings;
    const readBool = (key, fallback) => (typeof req.body[key] === 'boolean' ? req.body[key] : fallback);
    const next = {
      language,
      timezone: timezone || null,
      afkPings,
      helpSimple: readBool('helpSimple', current.helpSimple),
      allowSnipes: readBool('allowSnipes', current.allowSnipes),
      allowRoleplay: readBool('allowRoleplay', current.allowRoleplay),
      lastfmReactions: readBool('lastfmReactions', current.lastfmReactions),
    };

    await client.query('BEGIN');
    await client.query(
      `INSERT INTO user_language ("userId", language, source, "createdAt", "updatedAt")
       VALUES ($1, $2, 'manual', now(), now())
       ON CONFLICT ("userId") DO UPDATE SET language = EXCLUDED.language, source = 'manual', "updatedAt" = now()`,
      [req.session.user.id, next.language],
    );
    await client.query(
      `INSERT INTO user_settings ("userId", "helpSimple", timezone, "afkPings", "allowSnipes", "allowRoleplay", "lastfmReactions", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, now(), now())
       ON CONFLICT ("userId") DO UPDATE SET
         "helpSimple" = EXCLUDED."helpSimple",
         timezone = EXCLUDED.timezone,
         "afkPings" = EXCLUDED."afkPings",
         "allowSnipes" = EXCLUDED."allowSnipes",
         "allowRoleplay" = EXCLUDED."allowRoleplay",
         "lastfmReactions" = EXCLUDED."lastfmReactions",
         "updatedAt" = now()`,
      [req.session.user.id, next.helpSimple, next.timezone, next.afkPings, next.allowSnipes, next.allowRoleplay, next.lastfmReactions],
    );
    await client.query('COMMIT');
    res.json({ settings: await loadUserSettings(req.session.user.id) });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch {}
    next(err);
  } finally {
    client.release();
  }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

app.use((err, req, res, next) => {
  console.error('[dashboard]', err);
  if (req.path.startsWith('/api')) return res.status(500).json({ error: 'server_error' });
  res.status(500).send('Dashboard error.');
});

ensureTables()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`[dashboard] listening on http://${HOST}:${PORT} (public: ${BASE_URL})`);
    });
  })
  .catch((err) => {
    console.error('[dashboard] database error:', err.message);
    process.exit(1);
  });
