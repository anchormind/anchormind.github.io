# Anchormind Contact Worker (Cloudflare Workers + Resend)

Zero-dependency Cloudflare Worker that delivers contact form submissions from `anchormind.com` straight to `info@anchormind.com` via Resend with CORS enforcement, honeypot spam filtering, IP rate limiting, and `Reply-To` set to the sender.

## Setup (~3 minutes)

1. **Create a Resend API key**
   - Sign in at [resend.com](https://resend.com) (free tier: 3,000 emails/month).
   - Add & verify domain `anchormind.com` (add the 2 DNS records in GoDaddy DNS).
   - Create an API key (`re_...`).
   - *(Optional: to test before verifying DNS, temporarily set `FROM_EMAIL = "Anchormind Website <onboarding@resend.dev>"` in `wrangler.toml`.)*

2. **Deploy the Cloudflare Worker**
   ```bash
   cd worker
   npm install
   npx wrangler login
   npx wrangler secret put RESEND_API_KEY
   npx wrangler deploy
   ```

3. **Connect the website**
   - Copy the deployed Worker URL printed by `wrangler deploy` (e.g. `https://anchormind-contact.<your-subdomain>.workers.dev`).
   - Update `form_endpoint` in `../_config.yml` with that URL, commit, and push `master`.
