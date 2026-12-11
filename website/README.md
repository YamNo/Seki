# Seki website

A dependency-free static site for the Seki bot: landing page, documentation, premium plans, checkout,
account help and legal pages. Every page is self-contained (HTML + CSS + JS), so it can be served by
nginx, Apache, Caddy or any static host, or opened directly from disk.

```
website/
  index.html            landing page
  premium.html          plans, perks and comparison
  checkout.html         plan + payment method + order summary
  docs.html             documentation
  account.html          account and premium management
  privacy.html          privacy policy
  terms.html            terms of service
  assets/
    icon.svg            vector bot icon
    icon.png            1024×1024 render used by the pages and the banner
    help-banner.png     generated banner for the bot help menu
    legal.css           shared stylesheet for the legal pages
```

## 1. Set your real links

`index.html` — the `LINKS` object near the bottom:

```js
const LINKS = {
  invite: "https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands",
  support: "https://discord.gg/YOUR_INVITE",
  vote: "https://top.gg/bot/YOUR_BOT_ID/vote"
};
```

`premium.html`, `checkout.html`, `privacy.html` and `terms.html` — the same `invite` and `support` values.

`checkout.html` — connect your payment provider:

```js
const CHECKOUT_LINKS = {
  server: { paypal: "", qris: "" },
  user: { paypal: "", qris: "" },
  branding: { paypal: "", qris: "" }
};

const PRICES = {
  server: "",
  user: "",
  branding: ""
};
```

- Put a PayPal checkout URL in `paypal` and a QRIS checkout URL in `qris` for each plan.
- The English checkout shows **PayPal only**; the Indonesian checkout shows **QRIS only**. Switching
  the language switches the payment method.
- Put a display price in `PRICES` such as `"$4.99"`; leave it empty to show “See price”.
- Until a plan link is filled, the page shows a notice instead of redirecting.

## Docs and account

- `docs.html` — getting started, command reference, premium, account and troubleshooting.
- `account.html` — how to update the profile card, language, premium and data preferences through
  Discord commands. There is no website login; these pages explain the bot commands.

Both are bilingual and use `assets/docs.css` (which imports `assets/legal.css`).

## 2. Legal pages

`privacy.html` and `terms.html` are bilingual (EN/ID) and use the shared `assets/legal.css`.
They are practical templates, not legal advice.

Before publishing, review them and adjust:

- the operator name (`yamno`) and contact method;
- the retention period and the list of third-party providers you actually use;
- the governing-law section in `terms.html` (set your country/jurisdiction);
- the “Last updated” date.

The language switch and `?lang=id` work the same way as the other pages.

## 3. Language

English is the default. The `EN / ID` switch in the navigation changes the whole page without a
reload, including the checkout summary. `?lang=id` opens a page directly in Indonesian:

```
https://seki.example.com/index.html?lang=id
https://seki.example.com/premium.html?lang=id
https://seki.example.com/checkout.html?lang=id
```

The translations live in the `ID_TEXT` / `I18N` objects in each page. Add another language by copying
the `id` block and extending the switch.

The bot already supports the same languages. The default is English; users change it with the
`language` command (`/language` or `,language`) and the choice follows their account.

## 4. Serve it on the VPS

Copy the `website` folder to the server, for example `/var/www/seki`.

```nginx
server {
    listen 80;
    server_name seki.example.com;

    root /var/www/seki;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(png|jpg|svg|css|js|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/seki /etc/nginx/sites-enabled/seki
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d seki.example.com
```

## 5. Bot environment

After the site is reachable, set these in the bot's `.env` (or hosting panel):

```env
WEBSITE=https://seki.example.com
PREMIUM_URL=https://seki.example.com/premium.html
VOTE_URL=https://top.gg/bot/YOUR_BOT_ID/vote
PREMIUM_PAYMENTS=PayPal for English, QRIS for Indonesian.
HELP_BANNER=https://seki.example.com/assets/help-banner.png
```

- `WEBSITE` adds the Website button to the help menu.
- `PREMIUM_URL` opens the plans page; point it at `checkout.html` instead if you prefer.
- The site flow is **Home → Premium → Checkout**; keep the pages separate.
- `VOTE_URL` powers the vote link.
- `PREMIUM_PAYMENTS` is the payment line shown on the premium card.
- `HELP_BANNER` must be a direct `https://` image link, hence the deployed PNG path.

## 6. Icon

The site and the help banner use `assets/icon.png` (1024×1024). Replace both `icon.png` and
`icon.svg` with your own artwork if you have a different icon, then run the banner generator again.

## 7. Regenerate the help banner

After `npm install`:

```bash
node tools/generate-help-banner.js
```

It reads `website/assets/icon.png`, draws the 1500×500 banner with the bot's bundled fonts and
rewrites `website/assets/help-banner.png`. Edit the text, colors or layout in
`tools/generate-help-banner.js` for a different look.
