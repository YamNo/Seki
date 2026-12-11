const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const LANGUAGES = [
  ['en', 'English'], ['id', 'Bahasa Indonesia'], ['hi', 'हिन्दी'], ['es', 'Español'],
  ['fr', 'Français'], ['de', 'Deutsch'], ['pt-BR', 'Português (Brasil)'], ['ru', 'Русский'],
  ['tr', 'Türkçe'], ['ja', '日本語'], ['ko', '한국어'], ['zh-CN', '简体中文'], ['ar', 'العربية'],
];

const I18N = {
  en: {
    'login.title': 'Your server, in one place.',
    'login.sub': 'Sign in with Discord to manage Seki, update server settings and check your premium plan.',
    'login.btn': 'Continue with Discord',
    'login.note': 'We only request your Discord ID and the list of servers you can manage.',
    'top.dashboard': 'Dashboard',
    'top.logout': 'Logout',
    'top.search': 'Search server...',
    'top.noGuilds': 'No servers where you have Manage Server.',
    'top.select': 'Select a server to manage.',
    'top.owner': 'Owner',
    'top.admin': 'Admin',
    'tab.overview': 'Overview',
    'tab.settings': 'Settings',
    'tab.premium': 'Premium',
    'tab.account': 'Account',
    'tab.activity': 'Activity',
    'overview.prefix': 'Prefix',
    'overview.autoReact': 'AutoReact',
    'overview.logging': 'Logging',
    'overview.premium': 'Server premium',
    'overview.quick': 'Quick links',
    'overview.support': 'Support server',
    'overview.website': 'Website',
    'overview.upgrade': 'Premium plans',
    'settings.title': 'Server settings',
    'settings.prefix': 'Prefix',
    'settings.prefixHint': '1–5 characters, no spaces.',
    'settings.autoReact': 'AutoReact',
    'settings.logging': 'Logging',
    'settings.welcomeIn': 'Welcome messages',
    'settings.welcomeOut': 'Farewell messages',
    'premium.title': 'Premium',
    'premium.server': 'Server Premium',
    'premium.branding': 'Branding Premium',
    'premium.user': 'User Premium',
    'premium.compare': 'Compare plans',
    'premium.checkout': 'Checkout',
    'premium.manual': 'Premium activation is handled manually via the support server after payment.',
    'account.title': 'Your account',
    'account.language': 'Bot language',
    'account.timezone': 'Timezone',
    'account.afk': 'AFK ping mode',
    'account.afkChannel': 'Channel only',
    'account.afkDm': 'Channel and DM',
    'account.afkNone': 'Nothing',
    'account.snipes': 'Allow snipes',
    'account.roleplay': 'Allow roleplay',
    'account.lastfm': 'Last.fm reactions',
    'account.helpSimple': 'Simple help menu',
    'activity.title': 'Recent activity',
    'activity.time': 'Time',
    'activity.user': 'User',
    'activity.action': 'Action',
    'activity.empty': 'No activity yet.',
    'activity.settingsUpdate': 'Settings updated',
    'common.save': 'Save changes',
    'common.saved': 'Saved',
    'common.loading': 'Loading...',
    'common.on': 'On',
    'common.off': 'Off',
    'common.active': 'Active',
    'common.inactive': 'Inactive',
    'common.never': 'Never expires',
    'common.error': 'Something went wrong. Try again.',
    'common.forbidden': 'You do not have permission for this server.',
    'common.unauthorized': 'Please sign in again.',
    'premium.until': 'Ends',
  },
  id: {
    'login.title': 'Server-mu, dalam satu tempat.',
    'login.sub': 'Masuk dengan Discord untuk mengelola Seki, mengubah setting server, dan melihat paket premium.',
    'login.btn': 'Lanjut dengan Discord',
    'login.note': 'Kami hanya meminta ID Discord dan daftar server yang bisa kamu kelola.',
    'top.dashboard': 'Dashboard',
    'top.logout': 'Keluar',
    'top.search': 'Cari server...',
    'top.noGuilds': 'Tidak ada server dengan izin Manage Server.',
    'top.select': 'Pilih server untuk dikelola.',
    'top.owner': 'Owner',
    'top.admin': 'Admin',
    'tab.overview': 'Ringkasan',
    'tab.settings': 'Setting',
    'tab.premium': 'Premium',
    'tab.account': 'Akun',
    'tab.activity': 'Aktivitas',
    'overview.prefix': 'Prefix',
    'overview.autoReact': 'AutoReact',
    'overview.logging': 'Logging',
    'overview.premium': 'Premium server',
    'overview.quick': 'Link cepat',
    'overview.support': 'Server dukungan',
    'overview.website': 'Website',
    'overview.upgrade': 'Paket premium',
    'settings.title': 'Setting server',
    'settings.prefix': 'Prefix',
    'settings.prefixHint': '1–5 karakter, tanpa spasi.',
    'settings.autoReact': 'AutoReact',
    'settings.logging': 'Logging',
    'settings.welcomeIn': 'Pesan welcome',
    'settings.welcomeOut': 'Pesan farewell',
    'premium.title': 'Premium',
    'premium.server': 'Server Premium',
    'premium.branding': 'Branding Premium',
    'premium.user': 'User Premium',
    'premium.compare': 'Bandingkan paket',
    'premium.checkout': 'Checkout',
    'premium.manual': 'Aktivasi premium dilakukan manual lewat server dukungan setelah pembayaran.',
    'account.title': 'Akunmu',
    'account.language': 'Bahasa bot',
    'account.timezone': 'Zona waktu',
    'account.afk': 'Mode ping AFK',
    'account.afkChannel': 'Hanya channel',
    'account.afkDm': 'Channel dan DM',
    'account.afkNone': 'Tidak ada',
    'account.snipes': 'Izinkan snipe',
    'account.roleplay': 'Izinkan roleplay',
    'account.lastfm': 'Reaksi Last.fm',
    'account.helpSimple': 'Menu help sederhana',
    'activity.title': 'Aktivitas terbaru',
    'activity.time': 'Waktu',
    'activity.user': 'User',
    'activity.action': 'Aksi',
    'activity.empty': 'Belum ada aktivitas.',
    'activity.settingsUpdate': 'Setting diperbarui',
    'common.save': 'Simpan perubahan',
    'common.saved': 'Tersimpan',
    'common.loading': 'Memuat...',
    'common.on': 'Aktif',
    'common.off': 'Nonaktif',
    'common.active': 'Aktif',
    'common.inactive': 'Tidak aktif',
    'common.never': 'Tidak pernah berakhir',
    'common.error': 'Terjadi kesalahan. Coba lagi.',
    'common.forbidden': 'Kamu tidak punya izin untuk server ini.',
    'common.unauthorized': 'Silakan login ulang.',
    'premium.until': 'Berakhir',
  },
};

const state = {
  lang: localStorage.getItem('seki.dash.lang') || 'en',
  user: null,
  guilds: [],
  guild: null,
  settings: null,
  premium: null,
  userSettings: null,
  csrf: null,
  tab: 'overview',
};

const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

function applyStatic() {
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  const search = $('#guildSearch');
  if (search) search.placeholder = t('top.search');
}

function setLang(lang) {
  state.lang = lang === 'id' ? 'id' : 'en';
  localStorage.setItem('seki.dash.lang', state.lang);
  document.documentElement.lang = state.lang;
  $$('[data-lang]').forEach((btn) => btn.classList.toggle('active', btn.dataset.lang === state.lang));
  applyStatic();
  if (state.guild) renderGuild();
}

function toast(message, bad = false) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.toggle('bad', bad);
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function formatDate(value) {
  if (!value) return t('common.never');
  return new Intl.DateTimeFormat(state.lang === 'id' ? 'id-ID' : 'en-GB', {
    dateStyle: 'medium', timeStyle: 'short',
  }).format(new Date(value));
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers['content-type']) headers['content-type'] = 'application/json';
  if (state.csrf && options.method && options.method !== 'GET') headers['x-csrf-token'] = state.csrf;
  const res = await fetch(path, { ...options, headers });
  if (res.status === 401) {
    showLogin();
    throw new Error('unauthorized');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function showLogin() {
  $('#app').classList.add('hidden');
  $('#login').classList.remove('hidden');
  applyStatic();
}

function showApp() {
  $('#login').classList.add('hidden');
  $('#app').classList.remove('hidden');
}

function setBadge(el, active, activeText, inactiveText) {
  el.textContent = active ? activeText : inactiveText;
  el.classList.toggle('on', !!active);
  el.classList.toggle('off', !active);
}

function renderUser() {
  $('#userAvatar').src = state.user.avatarUrl;
  $('#userAvatar').alt = state.user.globalName;
  $('#userName').textContent = state.user.globalName;
}

function renderGuildList(filter = '') {
  const list = $('#guildList');
  const query = filter.trim().toLowerCase();
  const guilds = state.guilds.filter((g) => g.name.toLowerCase().includes(query));
  list.innerHTML = guilds.map((g) => `
    <button type="button" class="guild-item ${state.guild && state.guild.id === g.id ? 'active' : ''}" data-guild="${g.id}">
      <img src="${escapeHtml(g.iconUrl || '/icon.svg')}" alt="">
      <span>${escapeHtml(g.name)}</span>
    </button>
  `).join('');
  list.querySelectorAll('[data-guild]').forEach((btn) => {
    btn.addEventListener('click', () => selectGuild(btn.dataset.guild));
  });
  $('#noGuilds').classList.toggle('hidden', state.guilds.length > 0);
}

async function loadMe() {
  try {
    const data = await api('/api/me');
    state.user = data.user;
    state.guilds = data.guilds || [];
    state.csrf = data.csrf;
    showApp();
    renderUser();
    renderGuildList();
    const saved = localStorage.getItem('seki.dash.guild');
    const target = state.guilds.find((g) => g.id === saved) || state.guilds[0];
    if (target) await selectGuild(target.id);
    else {
      $('#empty').classList.remove('hidden');
      $('#guildView').classList.add('hidden');
    }
  } catch (err) {
    if (err.message !== 'unauthorized') {
      showLogin();
      toast(t('common.error'), true);
    }
  }
}

async function selectGuild(id) {
  const guild = state.guilds.find((g) => g.id === id);
  if (!guild) return;
  state.guild = guild;
  state.tab = 'overview';
  state.audit = null;
  localStorage.setItem('seki.dash.guild', id);
  renderGuildList($('#guildSearch').value);
  try {
    const data = await api(`/api/guilds/${id}/settings`);
    state.settings = data.settings;
    state.premium = data.premium;
    renderGuild();
  } catch (err) {
    toast(err.message === 'forbidden' ? t('common.forbidden') : t('common.error'), true);
  }
}

function renderGuild() {
  if (!state.guild || !state.settings) return;
  $('#empty').classList.add('hidden');
  $('#guildView').classList.remove('hidden');
  const g = state.guild;
  $('#guildIcon').src = g.iconUrl || '/icon.svg';
  $('#guildIcon').alt = g.name;
  $('#guildName').textContent = g.name;
  $('#guildMeta').textContent = `${g.owner ? t('top.owner') : t('top.admin')} · ${g.id}`;
  setBadge($('#premiumBadge'), state.premium.server.active, t('common.active'), t('common.inactive'));

  renderOverview();
  renderSettings();
  renderPremium();
  renderAccount();
  renderTabs();
}

function renderOverview() {
  const s = state.settings;
  $('#ovPrefix').textContent = s.prefix;
  $('#ovAutoReact').textContent = s.autoreactEnabled ? t('common.on') : t('common.off');
  $('#ovLogging').textContent = s.loggingEnabled ? t('common.on') : t('common.off');
  $('#ovPremium').textContent = state.premium.server.active ? t('common.active') : t('common.inactive');
}

function renderSettings() {
  const s = state.settings;
  $('#prefix').value = s.prefix;
  $('#autoreactEnabled').checked = s.autoreactEnabled;
  $('#loggingEnabled').checked = s.loggingEnabled;
  $('#welcomeInOn').checked = s.welcomeInOn;
  $('#welcomeOutOn').checked = s.welcomeOutOn;
}

function renderPremium() {
  const p = state.premium;
  setBadge($('#premServer'), p.server.active, t('common.active'), t('common.inactive'));
  setBadge($('#premBranding'), p.branding.active, t('common.active'), t('common.inactive'));
  setBadge($('#premUser'), p.user.active, t('common.active'), t('common.inactive'));
  $('#premServerUntil').textContent = p.server.active ? `${t('premium.until')}: ${formatDate(p.server.expiresAt)}` : '';
  $('#premBrandingUntil').textContent = p.branding.active ? `${t('premium.until')}: ${formatDate(p.branding.expiresAt)}` : '';
  $('#premUserUntil').textContent = p.user.active ? `${t('premium.until')}: ${formatDate(p.user.expiresAt)}` : '';
}

function renderAccount() {
  const s = state.userSettings;
  if (!s) return;
  const select = $('#language');
  if (select.options.length === 0) {
    select.innerHTML = LANGUAGES.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
  }
  select.value = s.language;
  $('#timezone').value = s.timezone || '';
  $('#afkPings').value = s.afkPings;
  $('#allowSnipes').checked = s.allowSnipes;
  $('#allowRoleplay').checked = s.allowRoleplay;
  $('#lastfmReactions').checked = s.lastfmReactions;
  $('#helpSimple').checked = s.helpSimple;
}

async function loadAccount() {
  if (state.userSettings) { renderAccount(); return; }
  try {
    const data = await api('/api/me/settings');
    state.userSettings = data.settings;
    renderAccount();
  } catch {
    toast(t('common.error'), true);
  }
}

function renderTabs() {
  $$('.tabs button').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === state.tab));
  $$('.tab-panel').forEach((panel) => panel.classList.toggle('hidden', panel.id !== `tab-${state.tab}`));
  if (state.tab === 'account') loadAccount();
  if (state.tab === 'activity') loadAudit();
}

async function loadAudit() {
  if (!state.guild) return;
  try {
    const data = await api(`/api/guilds/${state.guild.id}/audit`);
    const rows = data.entries || [];
    $('#auditEmpty').classList.toggle('hidden', rows.length > 0);
    $('#auditBody').innerHTML = rows.map((r) => `
      <tr>
        <td class="mono">${escapeHtml(formatDate(r.created_at))}</td>
        <td class="mono">${escapeHtml(r.user_id)}</td>
        <td>${r.action === 'settings.update' ? t('activity.settingsUpdate') : escapeHtml(r.action)}</td>
      </tr>
    `).join('');
  } catch {
    toast(t('common.error'), true);
  }
}

function switchTab(tab) {
  state.tab = tab;
  renderTabs();
}

$$('.tabs button').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
$$('[data-lang]').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.lang)));

$('#guildSearch').addEventListener('input', (e) => renderGuildList(e.target.value));

$('#logoutBtn').addEventListener('click', async () => {
  try {
    await api('/auth/logout', { method: 'POST' });
  } catch {}
  showLogin();
});

$('#settingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.guild) return;
  try {
    const body = {
      prefix: $('#prefix').value,
      autoreactEnabled: $('#autoreactEnabled').checked,
      loggingEnabled: $('#loggingEnabled').checked,
      welcomeInOn: $('#welcomeInOn').checked,
      welcomeOutOn: $('#welcomeOutOn').checked,
    };
    const data = await api(`/api/guilds/${state.guild.id}/settings`, { method: 'PATCH', body: JSON.stringify(body) });
    state.settings = data.settings;
    renderGuild();
    toast(t('common.saved'));
  } catch (err) {
    toast(err.message === 'invalid_prefix' ? t('settings.prefixHint') : t('common.error'), true);
  }
});

$('#accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const body = {
      language: $('#language').value,
      timezone: $('#timezone').value,
      afkPings: $('#afkPings').value,
      allowSnipes: $('#allowSnipes').checked,
      allowRoleplay: $('#allowRoleplay').checked,
      lastfmReactions: $('#lastfmReactions').checked,
      helpSimple: $('#helpSimple').checked,
    };
    const data = await api('/api/me/settings', { method: 'PATCH', body: JSON.stringify(body) });
    state.userSettings = data.settings;
    renderAccount();
    toast(t('common.saved'));
  } catch {
    toast(t('common.error'), true);
  }
});

setLang(state.lang);
loadMe();
