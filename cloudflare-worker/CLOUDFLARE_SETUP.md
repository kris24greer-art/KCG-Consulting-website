# Cloudflare Edge Setup Guide (Access + Hub Worker + Web Analytics)

Everything in your KCG Consulting website and `/owner-hub/` CRM works immediately on GitHub Pages today. Follow these 3 quick steps in your Cloudflare dashboard whenever you want **edge Zero-Trust protection**, **cross-device cloud sync**, and **live AI lead prospecting from your phone**.

---

## 1. Deploy the Unified Hub Worker (`kcg-hub-api`) — 2 Minutes

Inside `cloudflare-worker/`:

```bash
# 1. Create free Cloudflare KV storage for CRM sync, live lead inbox & cookieless analytics
npx wrangler kv namespace create KCG_HUB_KV
# Paste the returned id into wrangler.toml and uncomment [[kv_namespaces]]

# 2. Add your Gemini API key (for live Southern Oregon AI Lead Prospecting)
npx wrangler secret put GEMINI_API_KEY

# 3. Deploy to https://kcg-hub-api.kris24greer.workers.dev
npx wrangler deploy
```

Then:
1. Open `https://kcgconsultingor.com/owner-hub/` → **Settings & Backup** → **Cross-Device Cloud Sync**.
2. Paste `https://kcg-hub-api.kris24greer.workers.dev` and click **Save & Test**.
3. (Optional) Set `hubWorkerUrl` in `site/src/data/studioData.ts` so every visitor's `#contact` form submission and demo click posts directly to your Worker from any device!

---

## 2. Lock `/owner-hub/*` Behind Cloudflare Access (Free Zero-Trust) — 2 Minutes

If your DNS for `kcgconsultingor.com` is proxied through Cloudflare (or hosted on Cloudflare Pages):

1. Open **Cloudflare Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Set:
   - **Application name:** `KCG Owner Hub CRM`
   - **Domain:** `kcgconsultingor.com`
   - **Path:** `owner-hub`
3. Add an **Allow** policy:
   - **Include → Emails:** `Kris@kcgconsultingor.com` (and your personal Google email if different).
4. Save! Now Cloudflare blocks all unauthorized traffic to `kcgconsultingor.com/owner-hub/*` at the network edge before any files even download.

---

## 3. Enable Free Cloudflare Web Analytics (Zero Cookies) — 1 Minute

1. Open **Cloudflare Dashboard → Web Analytics → Add a site → `kcgconsultingor.com`**.
2. Copy the 32-character token from the Cloudflare beacon snippet.
3. Paste it into the commented `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" ...>` tag in `site/index.html` and rebuild.
